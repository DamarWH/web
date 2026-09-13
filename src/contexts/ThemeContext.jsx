import { createContext, useContext, useEffect, useState } from "react";
import api from "../services/api"; // Assuming services/api exists and handles auth requests

const ThemeContext = createContext();

export const useTheme = () => useContext(ThemeContext);

export const ThemeProvider = ({ children }) => {
    const [theme, setTheme] = useState("system"); // 'light', 'dark', or 'system'
    const [isReady, setIsReady] = useState(false);

    // Initialize theme from localStorage or auth state
    useEffect(() => {
        const initializeTheme = async () => {
            try {
                // Try getting from local storage first for immediate paint
                const localTheme = localStorage.getItem("preferredTheme");
                if (localTheme) {
                    setTheme(localTheme);
                }

                // Check if user is logged in
                const token = localStorage.getItem("token");
                if (token) {
                    // Note: Ideally, the login/me endpoint returns the preferred_theme
                    const userObjStr = localStorage.getItem("user");
                    if (userObjStr) {
                        try {
                            const user = JSON.parse(userObjStr);
                            if (user.preferred_theme) {
                                setTheme(user.preferred_theme);
                                localStorage.setItem("preferredTheme", user.preferred_theme);
                            }
                        } catch (e) {
                            console.error("Error parsing user from localstorage", e);
                        }
                    }
                }
            } catch (err) {
                console.error("Failed to initialize theme", err);
            } finally {
                setIsReady(true);
            }
        };
        initializeTheme();
    }, []);

    // Update document class when theme changes
    useEffect(() => {
        const root = window.document.documentElement;

        // Remove both classes first
        root.classList.remove("light", "dark");

        let effectiveTheme = theme;
        if (theme === "system") {
            const systemPrefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
            effectiveTheme = systemPrefersDark ? "dark" : "light";

            // Listen for system theme changes if set to system
            const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
            const handleChange = (e) => {
                if (theme === "system") {
                    const newEffectiveTheme = e.matches ? "dark" : "light";
                    root.classList.remove("light", "dark");
                    root.classList.add(newEffectiveTheme);
                }
            };
            mediaQuery.addEventListener("change", handleChange);

            root.classList.add(effectiveTheme);

            return () => mediaQuery.removeEventListener("change", handleChange);
        } else {
            root.classList.add(theme);
        }

    }, [theme]);

    const changeTheme = async (newTheme) => {
        setTheme(newTheme);
        localStorage.setItem("preferredTheme", newTheme);

        const token = localStorage.getItem("token");
        if (token) {
            try {
                const userObjStr = localStorage.getItem("user");
                if (userObjStr) {
                    const user = JSON.parse(userObjStr);
                    await api.put(`/users/${user.id}/profile`, {
                        nama: user.nama || user.display_name,
                        email: user.email,
                        preferred_theme: newTheme
                    }, {
                        headers: { Authorization: `Bearer ${token}` }
                    });

                    // Update local user object
                    user.preferred_theme = newTheme;
                    localStorage.setItem("user", JSON.stringify(user));
                }
            } catch (err) {
                console.error("Failed to sync theme to backend", err);
            }
        }
    };

    if (!isReady) return null;

    return (
        <ThemeContext.Provider value={{ theme, changeTheme }}>
            {children}
        </ThemeContext.Provider>
    );
};
