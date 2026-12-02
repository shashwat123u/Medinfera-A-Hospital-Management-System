import React from 'react';
import { Bell } from 'lucide-react';
import { Dropdown, DropdownItem } from '../ui/Dropdown';
import { useSocket } from '../../hooks/useSocket';

export const NotificationPanel = ({ notifications = [], onRead }) => {
  const { isConnected } = useSocket();

  const trigger = (
    <div className="relative p-2 text-slate-400 hover:text-slate-500 hover:bg-slate-100 rounded-full transition-colors">
      <Bell className="h-6 w-6" />
      {notifications.length > 0 && (
        <span className="absolute top-1.5 right-1.5 block h-2.5 w-2.5 rounded-full bg-red-500 ring-2 ring-white" />
      )}
    </div>
  );

  return (
    <Dropdown trigger={trigger} align="right">
      <div className="w-80 max-h-[400px] overflow-y-auto">
        <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between sticky top-0 bg-white z-10">
          <span className="text-sm font-semibold text-slate-800">Notifications</span>
          {isConnected && <span className="w-2 h-2 rounded-full bg-emerald-500" title="Live" />}
        </div>
        {notifications.length === 0 ? (
          <div className="px-4 py-8 text-center text-sm text-slate-500">
            No new notifications
          </div>
        ) : (
          notifications.map((notif) => (
            <DropdownItem 
              key={notif.id} 
              onClick={() => onRead && onRead(notif.id)}
              className="border-b border-slate-50 last:border-0 hover:bg-slate-50"
            >
              <div className="flex flex-col gap-1 py-1">
                <span className="text-sm font-medium text-slate-800">{notif.title}</span>
                <span className="text-xs text-slate-500 line-clamp-2">{notif.message}</span>
                <span className="text-xs text-slate-400 mt-1">{new Date(notif.createdAt).toLocaleTimeString()}</span>
              </div>
            </DropdownItem>
          ))
        )}
      </div>
    </Dropdown>
  );
};
