import React, { useState } from 'react';
import { UserPlus, Shield, Loader2 } from 'lucide-react';
import { UserRole } from '../types';
import { createUserWithEmailAndPassword, signOut } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { getSecondaryAuth, db } from '../firebase';

interface UserManagementProps {
  onAddUser?: (username: string, password: string, role: UserRole) => void; // Deprecated
}

const UserManagement: React.FC<UserManagementProps> = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [role, setRole] = useState<UserRole>('employee');
  const [isOpen, setIsOpen] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{type: 'success' | 'error', text: string} | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password || !username) return;

    setIsSubmitting(true);
    setStatusMsg(null);

    try {
      // Use secondary auth instance to avoid logging out the current admin
      const secondaryAuth = getSecondaryAuth();
      const userCredential = await createUserWithEmailAndPassword(secondaryAuth, email, password);
      
      // Store user role and metadata in Firestore
      await setDoc(doc(db, 'users', userCredential.user.uid), {
        username: username,
        email: email,
        role: role,
        createdAt: new Date().toISOString()
      });

      // Sign out the secondary instance immediately
      await signOut(secondaryAuth);

      setStatusMsg({ type: 'success', text: `User ${username} created successfully.` });
      setEmail('');
      setPassword('');
      setUsername('');
      setRole('employee');
      
      // Clear success message after 3 seconds
      setTimeout(() => setStatusMsg(null), 3000);

    } catch (error: any) {
      console.error("Error creating user:", error);
      let msg = "Failed to create user.";
      if (error.code === 'auth/email-already-in-use') {
        msg = "Email is already in use.";
      } else if (error.code === 'auth/weak-password') {
        msg = "Password should be at least 6 characters.";
      }
      setStatusMsg({ type: 'error', text: msg });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) {
    return (
      <button 
        onClick={() => setIsOpen(true)}
        className="w-full py-2 px-4 bg-slate-800 text-slate-300 text-sm rounded-lg hover:bg-slate-700 hover:text-white transition-colors flex items-center justify-center space-x-2"
      >
        <UserPlus className="w-4 h-4" />
        <span>Manage Staff Accounts</span>
      </button>
    );
  }

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm animate-in fade-in slide-in-from-top-2">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-slate-900 flex items-center gap-2">
          <Shield className="w-4 h-4 text-brand-600" />
          Create New Account
        </h3>
        <button 
          onClick={() => setIsOpen(false)}
          className="text-xs text-slate-500 hover:text-slate-800"
        >
          Close
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1">Username (Display Name)</label>
          <input 
            type="text" 
            required
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full p-2 border border-slate-300 rounded-md text-sm outline-none focus:border-brand-500"
            disabled={isSubmitting}
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1">Email</label>
          <input 
            type="email" 
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full p-2 border border-slate-300 rounded-md text-sm outline-none focus:border-brand-500"
            disabled={isSubmitting}
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1">Password</label>
          <input 
            type="password" 
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full p-2 border border-slate-300 rounded-md text-sm outline-none focus:border-brand-500"
            disabled={isSubmitting}
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1">Role</label>
          <div className="flex gap-4">
            <label className="flex items-center space-x-2 text-sm text-slate-700 cursor-pointer">
              <input 
                type="radio" 
                checked={role === 'employee'} 
                onChange={() => setRole('employee')}
                className="text-brand-600 focus:ring-brand-500"
                disabled={isSubmitting}
              />
              <span>Employee</span>
            </label>
            <label className="flex items-center space-x-2 text-sm text-slate-700 cursor-pointer">
              <input 
                type="radio" 
                checked={role === 'admin'} 
                onChange={() => setRole('admin')}
                className="text-brand-600 focus:ring-brand-500"
                disabled={isSubmitting}
              />
              <span>Admin</span>
            </label>
          </div>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full bg-slate-900 text-white py-2 rounded-lg text-sm font-medium hover:bg-slate-800 transition-colors disabled:opacity-70 flex items-center justify-center"
        >
          {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Create Account'}
        </button>

        {statusMsg && (
          <p className={`text-xs text-center font-medium mt-2 ${statusMsg.type === 'success' ? 'text-green-600' : 'text-red-600'}`}>
            {statusMsg.text}
          </p>
        )}
      </form>
    </div>
  );
};

export default UserManagement;