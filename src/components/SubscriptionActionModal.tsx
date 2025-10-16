import { useState } from 'react';

interface SubscriptionActionModalProps {
  subscription: {
    _id: string;
    key: string;
    product: string;
    role: string;
    isUsed: boolean;
    expiry: string;
  };
  onClose: () => void;
  onEdit: (subId: string, timeExtension: string, newRole: string) => void;
  onDelete: (subId: string) => void;
}

export default function SubscriptionActionModal({
  subscription,
  onClose,
  onEdit,
  onDelete
}: SubscriptionActionModalProps) {
  const [timeExtension, setTimeExtension] = useState('');
  const [selectedRole, setSelectedRole] = useState(subscription.role);

  const handleEdit = () => {
    if (!timeExtension) {
      alert('Please select a time extension');
      return;
    }

    onEdit(subscription._id, timeExtension, selectedRole);
    onClose();
  };

  const handleDelete = () => {
    if (!confirm(`Are you sure you want to delete license ${subscription.key}? This action cannot be undone.`)) {
      return;
    }

    onDelete(subscription._id);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fadeIn"
    >
      <div className="bg-[rgb(21,19,24)] border border-[rgb(32,31,37)] rounded-[14px] w-full max-w-[450px] p-8 relative animate-scaleIn">
        <div className="mb-6">
          <h2 className="text-white text-2xl font-bold mb-1">License Actions</h2>
        </div>

        <div className="space-y-6">
          <div>
            <label className="text-gray-300 text-sm font-medium mb-2 block">
              Extend Expiry Time:
            </label>
            <input
              type="text"
              placeholder="7d, 31d, 90d, 9999d"
              value={timeExtension}
              onChange={(e) => setTimeExtension(e.target.value)}
              className="w-full bg-[rgb(18,17,21)] border border-[rgb(32,31,37)] rounded-[12px] px-4 py-3 text-gray-300 text-sm placeholder-gray-500 focus:outline-none transition-colors"
            />
          </div>

          <div>
            <label className="text-gray-300 text-sm font-medium mb-2 block">
              Role:
            </label>
            <select
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value)}
              className="w-full bg-[rgb(18,17,21)] border border-[rgb(32,31,37)] rounded-[12px] px-4 py-3 text-gray-300 text-sm focus:outline-none transition-colors appearance-none cursor-pointer"
            >
              <option value="User">User</option>
              <option value="Admin">Admin</option>
              <option value="Owner">Owner</option>
            </select>
          </div>

          <div className="space-y-3">
            <button
              onClick={handleEdit}
              className="w-full bg-[rgb(75,70,175)] hover:bg-[rgb(85,80,185)] text-white rounded-[12px] py-3 font-medium text-sm transition-colors"
            >
              Edit License
            </button>

            <button
              onClick={handleDelete}
              className="w-full bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-[12px] py-3 font-medium text-sm transition-colors"
            >
              Delete License
            </button>
          </div>

          <button
            onClick={onClose}
            className="w-full bg-[rgb(32,31,37)] hover:bg-[rgb(40,38,45)] text-gray-300 rounded-[12px] py-3 font-medium text-sm transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
