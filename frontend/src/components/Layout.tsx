import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';

import styles from './Layout.module.css';
import Button from './ui/Button';

import { useAuth } from '../context/AuthContext.js';

function Layout() {
    const { isAuthenticated, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    return (
        <div className={styles.app}>
            <header className={styles.header}>
                <div className={`container ${styles.header__inner}`}>
                    <Link to="/" className={styles.logo}>
                        <span className={styles.logo__icon}>📚</span>
                        <span>Электронная библиотека</span>
                    </Link>
                    <nav className={styles.nav}>
                        <NavLink to="/" end className={styles.nav__link}>
                            Главная
                        </NavLink>
                        <NavLink to="/books" className={styles.nav__link}>
                            Каталог
                        </NavLink>
                        <NavLink to="/authors" className={styles.nav__link}>
                            Авторы
                        </NavLink>
                        {isAuthenticated && (
                            <>
                                <NavLink to="/favorites" className={styles.nav__link}>
                                    Избранное
                                </NavLink>
                                <NavLink to="/profile" className={styles.nav__link}>
                                    Профиль
                                </NavLink>
                            </>
                        )}
                        {isAuthenticated ? (
                            <Button
                                variant="secondary"
                                onClick={handleLogout}
                            >
                                Выйти
                            </Button>
                        ) : (
                            <NavLink to="/login" className="btn btn--primary">
                                Войти
                            </NavLink>
                        )}
                    </nav>
                </div>
            </header>

            <main className={`container ${styles.main}`}>
                <Outlet />
            </main>

            <footer className={styles.footer}>
                <div className="container">
                    <p>Электронная библиотека — поиск, чтение и добавление книг.</p>
                </div>
            </footer>
        </div>
    );
}

export default Layout;
