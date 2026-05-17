#!/usr/bin/env python3

import paramiko
import sys

def connect_to_pi(command=None):
    """Connect to Pi Zero and run command or open shell"""
    
    host = "penza.local"
    user = "pi"
    password = "666666"
    
    try:
        # Create SSH client
        client = paramiko.SSHClient()
        client.set_missing_host_key_policy(paramiko.AutoAddPolicy())
        
        print(f"Connecting to {user}@{host}...")
        client.connect(host, username=user, password=password, timeout=10)
        print("Connected!")
        
        if command:
            # Run specific command
            stdin, stdout, stderr = client.exec_command(command)
            print(stdout.read().decode())
            if stderr:
                print("Error:", stderr.read().decode())
        else:
            # Interactive shell
            print("Opening interactive shell (type 'exit' to quit)...")
            transport = client.get_transport()
            channel = transport.open_session()
            channel.invoke_shell()
            
            import select
            while True:
                r, w, x = select.select([channel, sys.stdin], [], [])
                if channel in r:
                    try:
                        x = channel.recv(1024)
                        if len(x) == 0:
                            break
                        sys.stdout.write(x.decode())
                        sys.stdout.flush()
                    except:
                        break
                if sys.stdin in r:
                    x = sys.stdin.read(1)
                    if len(x) == 0:
                        break
                    channel.send(x)
        
        client.close()
        
    except Exception as e:
        print(f"Error: {e}")
        sys.exit(1)

if __name__ == "__main__":
    cmd = " ".join(sys.argv[1:]) if len(sys.argv) > 1 else None
    connect_to_pi(cmd)
