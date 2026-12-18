import { Privacy, Terms } from './pages/Legal.jsx';
import { Routes, Route, NavLink, Link, Navigate } from 'react-router-dom';
import RayonNav from './components/RayonNav.jsx';
import { useApp } from './store.jsx';
import Logo from './components/Logo.jsx';
import Categories from './pages/Categories.jsx';
import Product from './pages/Product.jsx';
import Cart from './pages/Cart.jsx';
import Orders from './pages/Orders.jsx';
import Profile from './pages/Profile.jsx';
import Seller from './pages/Seller.jsx';
import Admin from './pages/Admin.jsx';
import Notifications from './pages/Notifications.jsx';
import Esplanade from './pages/Esplanade.jsx';

export default function App() {
  const { count, toast, user, login, notifs } = useApp();
  return (
    <div className="app">
      <header className="top">
        <Link to="/"><Logo /></Link>
        {user ? (
          <div className="topr">
            <Link to="/notifications" className="bell" aria-label={`Notifications${notifs.unread ? `, ${notifs.unread} non lues` : ''}`}>
              🔔{notifs.unread > 0 && <b className="bdg">{notifs.unread > 99 ? '99+' : notifs.unread}</b>}
            </Link>
            <Link to="/profil" className="avatar" aria-label="Mon profil">{(user.username || '?')[0].toUpperCase()}</Link>
          </div>
        ) : (
          <button className="btn sm ghost" onClick={login}>Connexion Pi</button>
        )}
      </header>
      <RayonNav />
      <main>
        <Routes>
          <Route path="/" element={<Esplanade />} />
          <Route path="/categories" element={<Categories />} />
          <Route path="/esplanade" element={<Navigate to="/" replace />} />
          <Route path="/accueil" element={<Navigate to="/" replace />} />
          <Route path="/produit/:id" element={<Product />} />
          <Route path="/panier" element={<Cart />} />
          <Route path="/commandes" element={<Orders />} />
          <Route path="/profil" element={<Profile />} />
          <Route path="/notifications" element={<Notifications />} />
          <Route path="/vendeur" element={<Seller />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="/confidentialite" element={<Privacy />} />
          <Route path="/conditions" element={<Terms />} />
        </Routes>
      </main>
      {toast && <div className="toast" role="status">{toast}</div>}
      <nav className="tabs">
        <NavLink to="/" end><i>🏠</i><span>Accueil</span></NavLink>
        <NavLink to="/panier"><i>🛒</i><span>Panier</span>{count > 0 && <b className="badge">{count}</b>}</NavLink>
        <NavLink to="/commandes"><i>📦</i><span>Commandes</span></NavLink>
        <NavLink to="/profil"><i>👤</i><span>Profil</span></NavLink>
      </nav>
    </div>
  );
}
