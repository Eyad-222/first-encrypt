import { useState, useEffect } from 'react';
import { Lock, User, Mail, Eye, EyeOff, LogOut, Key, CheckCircle } from 'lucide-react';

const ENCRYPTION_ACCOUNTS_KEY = 'encryptionSystemAccounts'; 
const LOGGED_IN_USER_KEY = 'encryptionSystemLoggedInUser'; 

const EncryptionSystem = () => {
  const [isAuth, setIsAuth] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const [user, setUser] = useState(null);
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [showPwd, setShowPwd] = useState(false);
  const [authError, setAuthError] = useState('');
  const [accounts, setAccounts] = useState([]); 
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [changePwdForm, setChangePwdForm] = useState({ oldPassword: '', newPassword: '' });
  const [changePwdError, setChangePwdError] = useState('');
  const [changePwdSuccess, setChangePwdSuccess] = useState('');


  useEffect(() => {
    try {
      const storedAccounts = localStorage.getItem(ENCRYPTION_ACCOUNTS_KEY);
      const initialAccounts = storedAccounts 
        ? JSON.parse(storedAccounts) 
        : []; 

      setAccounts(initialAccounts);
      
      const storedUser = localStorage.getItem(LOGGED_IN_USER_KEY);
      if (storedUser) {
        setUser(JSON.parse(storedUser));
        setIsAuth(true);
      }
      
    } catch (error) {
      console.error("Could not load data from localStorage", error);
    }
  }, []);

  const saveAccounts = (newAccounts) => {
    setAccounts(newAccounts);
    try {
      localStorage.setItem(ENCRYPTION_ACCOUNTS_KEY, JSON.stringify(newAccounts));
    } catch (error) {
      console.error("Could not save accounts to localStorage", error);
    }
  };

  const handleAuth = (e) => {
    e.preventDefault();
    setAuthError('');
    
    if (authMode === 'login') {
      const account = accounts.find(acc => acc.email === form.email && acc.password === form.password);
      if (account) {
        const currentUser = { email: account.email, name: account.name };
        setUser(currentUser);
        setIsAuth(true);
        localStorage.setItem(LOGGED_IN_USER_KEY, JSON.stringify(currentUser)); 
        setForm({ name: '', email: '', password: '' });
      } else {
        setAuthError('Invalid email or password. Please sign up if you do not have an account.');
      }
    } else if (authMode === 'signup') {
      const existingAccount = accounts.find(acc => acc.email === form.email);
      if (existingAccount) {
        setAuthError('An account with this email already exists. Please login.');
      } else if (form.name && form.email && form.password) {
        const newAccount = { name: form.name, email: form.email, password: form.password };
        saveAccounts([...accounts, newAccount]); 
        
        const currentUser = { email: form.email, name: form.name };
        setUser(currentUser);
        setIsAuth(true);
        localStorage.setItem(LOGGED_IN_USER_KEY, JSON.stringify(currentUser));
        setForm({ name: '', email: '', password: '' });
      } else {
        setAuthError('Please fill in all fields.');
      }
    }
  };

  const handleLogout = () => {
    setIsAuth(false); 
    setUser(null);
    localStorage.removeItem(LOGGED_IN_USER_KEY); 
    setForm({ name: '', email: '', password: '' });
  };
  
  const handleChangePassword = (e) => {
    e.preventDefault();
    setChangePwdError('');
    setChangePwdSuccess('');
    
    if (!changePwdForm.oldPassword || !changePwdForm.newPassword) {
      setChangePwdError('Please fill in both password fields.');
      return;
    }

    const currentAccountIndex = accounts.findIndex(acc => acc.email === user.email);
    const currentAccount = accounts[currentAccountIndex];

    if (!currentAccount) {
      setChangePwdError('User account not found. Please log out and try again.');
      return;
    }

    if (currentAccount.password !== changePwdForm.oldPassword) {
      setChangePwdError('Incorrect old password.');
      return;
    }
    
    const updatedAccounts = [...accounts];
    updatedAccounts[currentAccountIndex].password = changePwdForm.newPassword;
    
    saveAccounts(updatedAccounts);
    
    setChangePwdSuccess('Password successfully updated!');
    setChangePwdForm({ oldPassword: '', newPassword: '' });
    
    setTimeout(() => {
      setIsChangingPassword(false);
      setChangePwdSuccess('');
    }, 2000);
  };


  if (!isAuth) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-slate-900 to-gray-800 flex items-center justify-center p-6">
        <div className="max-w-md w-full">
          <div className="bg-gradient-to-r from-slate-800 to-slate-900 rounded-2xl shadow-2xl border border-slate-700 p-8">
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-cyan-600 rounded-full mb-4">
                <Lock className="text-white" size={32} />
              </div>
              <h1 className="text-3xl font-bold text-white mb-2">Encryption System</h1>
              <p className="text-slate-400">Secure your data with advanced encryption</p>
            </div>
            <div className="flex gap-2 mb-6">
              <button onClick={() => { setAuthMode('login'); setAuthError(''); }} className={'flex-1 py-3 rounded-lg font-semibold transition-all ' + (authMode === 'login' ? 'bg-cyan-600 text-white shadow-md shadow-cyan-900' : 'bg-slate-700 text-slate-300 hover:bg-slate-600')}>Login</button>
              <button onClick={() => { setAuthMode('signup'); setAuthError(''); }} className={'flex-1 py-3 rounded-lg font-semibold transition-all ' + (authMode === 'signup' ? 'bg-cyan-600 text-white shadow-md shadow-cyan-900' : 'bg-slate-700 text-slate-300 hover:bg-slate-600')}>Sign Up</button>
            </div>
            {authError && (
              <div className="mb-4 p-3 bg-red-900 border border-red-600 rounded-lg text-red-200 text-sm">
                {authError}
              </div>
            )}
            <form onSubmit={handleAuth} className="space-y-4">
              {authMode === 'signup' && (
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-slate-300 mb-2">Full Name</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-500" size={20} />
                    <input id="name" type="text" value={form.name} onChange={(e) => setForm({...form, name: e.target.value})} placeholder="Enter your name" className="w-full pl-11 pr-4 py-3 bg-slate-900 border border-slate-600 text-slate-200 rounded-lg focus:ring-2 focus:ring-cyan-500" required={authMode === 'signup'} />
                  </div>
                </div>
              )}
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-slate-300 mb-2">Email</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-500" size={20} />
                  <input id="email" type="email" value={form.email} onChange={(e) => setForm({...form, email: e.target.value})} placeholder="Enter email" className="w-full pl-11 pr-4 py-3 bg-slate-900 border border-slate-600 text-slate-200 rounded-lg focus:ring-2 focus:ring-cyan-500" required />
                </div>
              </div>
              <div>
                <label htmlFor="password-auth" className="block text-sm font-medium text-slate-300 mb-2">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-500" size={20} />
                  <input id="password-auth" type={showPwd ? 'text' : 'password'} value={form.password} onChange={(e) => setForm({...form, password: e.target.value})} placeholder="Enter password" className="w-full pl-11 pr-12 py-3 bg-slate-900 border border-slate-600 text-slate-200 rounded-lg focus:ring-2 focus:ring-cyan-500" required />
                  <button type="button" onClick={() => setShowPwd(!showPwd)} className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-500 hover:text-slate-300">
                    {showPwd ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
              </div>
              <button type="submit" className="w-full bg-gradient-to-r from-cyan-600 to-blue-600 text-white py-3 rounded-lg hover:from-cyan-700 hover:to-blue-700 font-semibold shadow-lg transition-all">
                {authMode === 'login' ? 'Login' : 'Create Account'}
              </button>
            </form>
            <div className="mt-6 text-center text-sm text-slate-400">
              <p>MTI University</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-slate-900 to-gray-800 p-4">
      <div className="max-w-7xl mx-auto">
        <div className="bg-gradient-to-r from-slate-800 to-slate-900 rounded-xl shadow-2xl border border-slate-700 p-4 mb-4">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                <Lock className="text-cyan-400" size={28} />
                Dimensional data encryption & Decryption system
              </h1>
              <p className="text-slate-300 text-sm mt-1">Secure Multi-Dimensional Data Encryption</p>
            </div>
            {user && (
              <div className="flex items-center gap-3">
                <div className="text-right hidden sm:block">
                  <div className="text-sm text-slate-400">Welcome, {user.name}</div>
                  <div className="text-xs text-slate-500">{user.email}</div>
                </div>
                <button 
                    onClick={() => {
                        setIsChangingPassword(true);
                        setChangePwdError('');
                        setChangePwdSuccess('');
                        setChangePwdForm({ oldPassword: '', newPassword: '' });
                    }}
                    className="flex items-center gap-2 px-3 py-2 bg-slate-600 hover:bg-slate-700 text-white rounded-lg text-sm transition-colors"
                >
                    <Key size={16} />
                    <span className="hidden sm:inline">Change Password</span>
                </button>
                <button onClick={handleLogout} className="flex items-center gap-2 px-3 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm transition-colors">
                  <LogOut size={16} />
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
        
        {isChangingPassword && (
          <div className="bg-slate-800 rounded-xl border border-slate-700 p-6 mb-4 max-w-lg mx-auto">
            <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <Key size={20} className="text-cyan-400" />
              Change Password
            </h2>
            <form onSubmit={handleChangePassword} className="space-y-4">
                {changePwdError && (
                  <div className="p-3 bg-red-900 border border-red-600 rounded-lg text-red-200 text-sm">{changePwdError}</div>
                )}
                {changePwdSuccess && (
                  <div className="p-3 bg-emerald-900 border border-emerald-600 rounded-lg text-emerald-200 text-sm flex items-center gap-2">
                    <CheckCircle size={16} />
                    {changePwdSuccess}
                  </div>
                )}
              <div>
                <label htmlFor="old-password" className="block text-sm font-medium text-slate-300 mb-2">Old Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-500" size={20} />
                  <input 
                    id="old-password"
                    type="password" 
                    value={changePwdForm.oldPassword} 
                    onChange={(e) => setChangePwdForm({...changePwdForm, oldPassword: e.target.value})} 
                    placeholder="Enter old password" 
                    className="w-full pl-11 pr-4 py-3 bg-slate-900 border border-slate-600 text-slate-200 rounded-lg focus:ring-2 focus:ring-cyan-500" required 
                  />
                </div>
              </div>
              <div>
                <label htmlFor="new-password" className="block text-sm font-medium text-slate-300 mb-2">New Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-500" size={20} />
                  <input 
                    id="new-password"
                    type="password" 
                    value={changePwdForm.newPassword} 
                    onChange={(e) => setChangePwdForm({...changePwdForm, newPassword: e.target.value})} 
                    placeholder="Enter new password" 
                    className="w-full pl-11 pr-4 py-3 bg-slate-900 border border-slate-600 text-slate-200 rounded-lg focus:ring-2 focus:ring-cyan-500" required 
                  />
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="submit" className="flex-1 bg-gradient-to-r from-cyan-600 to-blue-600 text-white py-3 rounded-lg hover:from-cyan-700 hover:to-blue-700 font-semibold transition-all">
                  Update Password
                </button>
                <button type="button" onClick={() => setIsChangingPassword(false)} className="px-4 py-3 bg-slate-600 text-white rounded-lg hover:bg-slate-700 font-semibold transition-all">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="text-center p-20">
          <p className="text-slate-500 text-xl font-semibold">Welcome !</p>
          <p className="text-slate-600 text-sm mt-2">The encryption & decryption process will be here</p>
        </div>
        
      </div>
    </div>
  );
};

export default EncryptionSystem;