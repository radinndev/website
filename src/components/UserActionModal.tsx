import { useState, useEffect } from 'react';

interface UserActionModalProps {
  user: {
    _id: string;
    userId: string;
    username: string;
    role: string;
    product: string;
    expiry: string;
  };
  onClose: () => void;
  onEdit: (userId: string, loginExtension: string, newRole: string) => void;
  onResetHWID: (userId: string) => void;
  onDelete: (userId: string) => void;
}

export default function UserActionModal({ user, onClose, onEdit, onResetHWID, onDelete }: UserActionModalProps) {
  const [loginExtension, setLoginExtension] = useState('');
  const [selectedRole, setSelectedRole] = useState(user.role);
  const [isLoading, setIsLoading] = useState(false);

  const handleClose = () => {
    onClose();
  };

  const handleEdit = () => {
    if (!loginExtension && selectedRole === user.role) {
      alert('Please enter a login time extension or change the role');
      return;
    }

    onEdit(user._id, loginExtension, selectedRole);
    handleClose();
  };

  const handleResetHWID = () => {
    if (!confirm('Are you sure you want to reset the HWID for this user?')) {
      return;
    }

    onResetHWID(user._id);
    handleClose();
  };

  const handleDelete = () => {
    if (!confirm(`Are you sure you want to delete user ${user.username}? This action cannot be undone.`)) {
      return;
    }

    onDelete(user._id);
    handleClose();
  };

  return (
    <div
      className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fadeIn"
    >
      <div className="bg-[rgb(21,19,24)] border border-[rgb(32,31,37)] rounded-[14px] w-full max-w-[450px] p-8 relative animate-scaleIn">
        <div className="mb-6">
          <h2 className="text-white text-2xl font-bold mb-1">User Actions</h2>
        </div>

        <div className="space-y-6">
          {/* Extend Login Time */}
          <div>
            <label className="text-gray-300 text-sm font-medium mb-2 block">
              Extend Login Time:
            </label>
            <input
              type="text"
              placeholder="7d, 31d, 90d, 9999d"
              value={loginExtension}
              onChange={(e) => setLoginExtension(e.target.value)}
              disabled={isLoading}
              className="w-full bg-[rgb(18,17,21)] border border-[rgb(32,31,37)] rounded-[12px] px-4 py-3 text-gray-300 text-sm placeholder-gray-500 focus:outline-none transition-colors"
            />
          </div>

          {/* Role */}
          <div>
            <label className="text-gray-300 text-sm font-medium mb-2 block">
              Role:
            </label>
            <select
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value)}
              disabled={isLoading}
              className="w-full bg-[rgb(18,17,21)] border border-[rgb(32,31,37)] rounded-[12px] px-4 py-3 text-gray-300 text-sm focus:outline-none transition-colors appearance-none cursor-pointer"
            >
              <option value="User">User</option>
              <option value="Admin">Admin</option>
              <option value="Owner">Owner</option>
            </select>
          </div>

          {/* Action Buttons */}
          <div className="space-y-3">
            <button
              onClick={handleEdit}
              disabled={isLoading}
              className="w-full bg-[rgb(75,70,175)] hover:bg-[rgb(85,80,185)] text-white rounded-[12px] py-3 font-medium text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Edit User
            </button>

            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={handleResetHWID}
                disabled={isLoading}
                className="bg-[rgb(75,70,175)] hover:bg-[rgb(85,80,185)] text-white rounded-[12px] py-3 font-medium text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Reset HWID
              </button>
              <button
                onClick={handleDelete}
                disabled={isLoading}
                className="bg-[rgb(75,70,175)] hover:bg-[rgb(85,80,185)] text-white rounded-[12px] py-3 font-medium text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Delete User
              </button>
            </div>
          </div>

          {/* Cancel Button */}
          <button
            onClick={handleClose}
            disabled={isLoading}
            className="w-full bg-[rgb(32,31,37)] hover:bg-[rgb(40,38,45)] text-gray-300 rounded-[12px] py-3 font-medium text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
