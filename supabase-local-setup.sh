#!/bin/bash

# Supabase Local Development Setup Script
# This script sets up and manages a local Supabase instance using Docker

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Functions
print_header() {
    echo -e "${BLUE}========================================${NC}"
    echo -e "${BLUE}$1${NC}"
    echo -e "${BLUE}========================================${NC}"
}

print_success() {
    echo -e "${GREEN}✅ $1${NC}"
}

print_error() {
    echo -e "${RED}❌ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

print_info() {
    echo -e "${BLUE}ℹ️  $1${NC}"
}

# Check if Docker is installed
check_docker() {
    if ! command -v docker &> /dev/null; then
        print_error "Docker is not installed. Please install Docker first."
        exit 1
    fi
    print_success "Docker is installed"
}

# Check if Docker Compose is installed
check_docker_compose() {
    if ! command -v docker-compose &> /dev/null; then
        print_error "Docker Compose is not installed. Please install Docker Compose first."
        exit 1
    fi
    print_success "Docker Compose is installed"
}

# Start Supabase
start_supabase() {
    print_header "Starting Supabase Local Instance"
    
    if [ ! -f "docker-compose.yml" ]; then
        print_error "docker-compose.yml not found in current directory"
        exit 1
    fi
    
    print_info "Starting Docker containers..."
    docker-compose up -d
    
    print_info "Waiting for services to be ready..."
    sleep 10
    
    # Check if services are running
    if docker-compose ps | grep -q "Up"; then
        print_success "Supabase services started successfully"
        print_info "Waiting for database to be ready..."
        sleep 5
        
        # Initialize database
        initialize_database
    else
        print_error "Failed to start Supabase services"
        exit 1
    fi
}

# Stop Supabase
stop_supabase() {
    print_header "Stopping Supabase Local Instance"
    
    if [ ! -f "docker-compose.yml" ]; then
        print_error "docker-compose.yml not found in current directory"
        exit 1
    fi
    
    print_info "Stopping Docker containers..."
    docker-compose down
    
    print_success "Supabase services stopped"
}

# Restart Supabase
restart_supabase() {
    print_header "Restarting Supabase Local Instance"
    stop_supabase
    sleep 2
    start_supabase
}

# Initialize database
initialize_database() {
    print_header "Initializing Database"
    
    print_info "Running database migrations..."
    
    # Wait for PostgreSQL to be ready
    until docker-compose exec -T postgres pg_isready -U postgres > /dev/null 2>&1; do
        print_info "Waiting for PostgreSQL..."
        sleep 2
    done
    
    print_success "PostgreSQL is ready"
    
    # Run setup.sql
    if [ -f "sql/setup.sql" ]; then
        print_info "Running sql/setup.sql..."
        docker-compose exec -T postgres psql -U postgres -d postgres -f /dev/stdin < sql/setup.sql
        print_success "sql/setup.sql executed"
    fi
    
    # Run energy_monitoring_extensions.sql
    if [ -f "sql/energy_monitoring_extensions.sql" ]; then
        print_info "Running sql/energy_monitoring_extensions.sql..."
        docker-compose exec -T postgres psql -U postgres -d postgres -f /dev/stdin < sql/energy_monitoring_extensions.sql
        print_success "sql/energy_monitoring_extensions.sql executed"
    fi
}

# Show status
show_status() {
    print_header "Supabase Local Instance Status"
    
    if [ ! -f "docker-compose.yml" ]; then
        print_error "docker-compose.yml not found in current directory"
        exit 1
    fi
    
    docker-compose ps
    
    echo ""
    print_info "Service URLs:"
    echo "  REST API:            http://localhost:3001"
    echo "  PostgreSQL:          localhost:5432"
    echo ""
    echo "Credentials:"
    echo "  Database User:       postgres"
    echo "  Database Password:   postgres"
    echo "  Database Name:       postgres"
    echo ""
    print_info "Connect to PostgreSQL:"
    echo "  psql -h localhost -U postgres -d postgres"
    echo ""
    print_info "Query REST API:"
    echo "  curl http://localhost:3001/"
}

# Show logs
show_logs() {
    print_header "Supabase Logs"
    
    if [ ! -f "docker-compose.yml" ]; then
        print_error "docker-compose.yml not found in current directory"
        exit 1
    fi
    
    if [ -z "$1" ]; then
        docker-compose logs -f
    else
        docker-compose logs -f "$1"
    fi
}

# Connect to database
connect_database() {
    print_header "Connecting to PostgreSQL"
    
    if ! command -v psql &> /dev/null; then
        print_error "psql is not installed. Please install PostgreSQL client tools."
        exit 1
    fi
    
    print_info "Connecting to PostgreSQL at localhost:5432..."
    psql -h localhost -U postgres -d postgres
}

# Reset database
reset_database() {
    print_header "Resetting Database"
    
    print_warning "This will delete all data in the database!"
    read -p "Are you sure? (yes/no): " confirm
    
    if [ "$confirm" != "yes" ]; then
        print_info "Reset cancelled"
        return
    fi
    
    print_info "Stopping containers..."
    docker-compose down
    
    print_info "Removing volumes..."
    docker volume rm supabase_postgres_data supabase_vector_data supabase_storage_data 2>/dev/null || true
    
    print_info "Starting containers..."
    docker-compose up -d
    
    print_info "Waiting for services..."
    sleep 10
    
    print_info "Initializing database..."
    initialize_database
    
    print_success "Database reset complete"
}

# Show help
show_help() {
    cat << EOF
Supabase Local Development Setup Script

Usage: ./supabase-local-setup.sh [COMMAND]

Commands:
  start              Start Supabase local instance
  stop               Stop Supabase local instance
  restart            Restart Supabase local instance
  status             Show status of services
  logs [SERVICE]     Show logs (optionally for specific service)
  db-connect         Connect to PostgreSQL database
  db-init            Initialize database with migrations
  db-reset           Reset database (WARNING: deletes all data)
  help               Show this help message

Examples:
  ./supabase-local-setup.sh start
  ./supabase-local-setup.sh logs postgres
  ./supabase-local-setup.sh db-connect

Service names for logs:
  postgres, studio, auth, rest, realtime, storage, kong, mailhog

EOF
}

# Main script
main() {
    case "${1:-help}" in
        start)
            check_docker
            check_docker_compose
            start_supabase
            show_status
            ;;
        stop)
            check_docker
            check_docker_compose
            stop_supabase
            ;;
        restart)
            check_docker
            check_docker_compose
            restart_supabase
            show_status
            ;;
        status)
            check_docker
            check_docker_compose
            show_status
            ;;
        logs)
            check_docker
            check_docker_compose
            show_logs "$2"
            ;;
        db-connect)
            connect_database
            ;;
        db-init)
            check_docker
            check_docker_compose
            initialize_database
            ;;
        db-reset)
            check_docker
            check_docker_compose
            reset_database
            ;;
        help)
            show_help
            ;;
        *)
            print_error "Unknown command: $1"
            show_help
            exit 1
            ;;
    esac
}

# Run main function
main "$@"
