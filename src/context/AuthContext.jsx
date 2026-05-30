import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { db } from '../firebase/config';

const AuthContext = createContext(null);

export const MONTH_NAMES = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const ADMIN_USER = 'admin';
const ADMIN_PASS_DEFAULT = 'dpworld2025';

export function AuthProvider({ children }) {
  const [screen, setScreen]               = useState('s-landing');
  const [currentUser, setCurrentUser]     = useState(null);   // { uid, key, name }
  const [isAdmin, setIsAdmin]             = useState(false);
  const [adminPassword, setAdminPassword] = useState(ADMIN_PASS_DEFAULT);
  const [toast, setToast]                 = useState({ msg: '', show: false });
  const toastTimer = useRef(null);

  // Load admin password from Firebase on mount
  useEffect(() => {
    if (!db) return;
    db.ref('adminConfig/password').once('value').then(snap => {
      if (snap.val()) setAdminPassword(snap.val());
    });
  }, []);

  // Browser back-button support
  useEffect(() => {
    const handlePop = (e) => {
      const scr = e.state?.screen || 's-landing';
      setScreen(scr);
    };
    window.addEventListener('popstate', handlePop);
    history.replaceState({ screen: 's-landing' }, '');
    return () => window.removeEventListener('popstate', handlePop);
  }, []);

  function go(scr, pushState = true) {
    setScreen(scr);
    window.scrollTo(0, 0);
    if (pushState) history.pushState({ screen: scr }, '');
  }

  function showToast(msg, ms = 3000) {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToast({ msg, show: true });
    toastTimer.current = setTimeout(() => setToast(t => ({ ...t, show: false })), ms);
  }

  function fmtDate(d) {
    if (!d) return '-';
    try { return new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }); }
    catch { return d; }
  }

  function getMonthKey(date) {
    const d = date instanceof Date ? date : new Date(date);
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
  }

  // Inspector login
  async function doLogin(username, password) {
    if (!db) throw new Error('Database not ready');
    const snap = await db.ref('users').orderByChild('username').equalTo(username).once('value');
    let found = null, foundKey = null;
    snap.forEach(c => { found = c.val(); foundKey = c.key; });
    if (!found || found.password !== password) throw new Error('Incorrect username or password.');
    setCurrentUser({ uid: foundKey, key: foundKey, name: found.name });
    go('s-dashboard');
    return found.name;
  }

  function doLogout() {
    setCurrentUser(null);
    go('s-landing');
  }

  // Admin login
  function doAdminLogin(u, p) {
    if (u === ADMIN_USER && p === adminPassword) {
      setIsAdmin(true);
      go('s-admin');
      return true;
    }
    return false;
  }

  function doAdminLogout() {
    setIsAdmin(false);
    go('s-landing');
  }

  const value = {
    db, screen, go,
    currentUser, setCurrentUser,
    isAdmin, setIsAdmin,
    adminPassword, setAdminPassword,
    toast,
    showToast,
    fmtDate,
    getMonthKey,
    ADMIN_USER,
    MONTH_NAMES,
    doLogin, doLogout,
    doAdminLogin, doAdminLogout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
