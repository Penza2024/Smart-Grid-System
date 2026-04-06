import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabaseClient';
import { X } from 'lucide-react';
import type { Notification } from '../types';
import '../styles/components.css';

export function NotificationsPanel() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!user) return;

    const fetchNotifications = async () => {
      const { data } = await supabase
        .from('notifications_log')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(50);

      if (data) {
        setNotifications(data);
        setUnreadCount(data.filter(n => !n.read).length);
      }
    };

    fetchNotifications();

    // Subscribe to real-time updates
    const subscription = supabase
      .from('notifications_log')
      .on('INSERT', (payload) => {
        if (payload.new.user_id === user.id) {
          setNotifications(prev => [payload.new, ...prev].slice(0, 50));
          setUnreadCount(prev => prev + 1);
        }
      })
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, [user]);

  const markAsRead = async (id: string) => {
    await supabase
      .from('notifications_log')
      .update({ read: true })
      .eq('id', id);

    setNotifications(prev =>
      prev.map(n => (n.id === id ? { ...n, read: true } : n))
    );
    setUnreadCount(prev => Math.max(0, prev - 1));
  };

  return (
    <div className="notifications-panel">
      <h3>Notifications {unreadCount > 0 && <span className="badge">{unreadCount}</span>}</h3>
      <div className="notifications-list">
        {notifications.length === 0 ? (
          <div className="empty">No notifications</div>
        ) : (
          notifications.map(notif => (
            <div key={notif.id} className={`notification ${notif.type} ${notif.read ? 'read' : 'unread'}`}>
              <div className="notification-content">
                <p className="message">{notif.message}</p>
                <small className="time">{new Date(notif.created_at).toLocaleString()}</small>
              </div>
              {!notif.read && (
                <button onClick={() => markAsRead(notif.id)} className="mark-read">
                  ✓
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
