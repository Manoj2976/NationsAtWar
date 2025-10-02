import React, { useState, useEffect, useCallback, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { GoogleGenAI } from "@google/genai";

type View = 'ENVIRONMENTS' | 'THEME' | 'ROLES' | 'WEAPON SECTOR' | 'CONTACT';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const Logo = ({ onClick }: { onClick: () => void }) => (
    <div
        className="logo"
        aria-label="Nations at War Logo, click to reset view"
        onClick={onClick}
        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onClick()}
        role="button"
        tabIndex={0}
    >
        NW
    </div>
);

type HeaderProps = {
    onTitleClick: () => void;
};

const Header = ({ onTitleClick }: HeaderProps) => (
    <header className="header" role="banner">
        <Logo onClick={onTitleClick} />
        <div
            className="header-title-group"
            onClick={onTitleClick}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onTitleClick()}
            role="button"
            tabIndex={0}
            aria-label="Reset view to homepage"
        >
            <h1 data-text="Nations at War">Nations at War</h1>
            <p className="header-subtitle">A Role-Playing Multiplayer Game</p>
        </div>
    </header>
);

const DevelopmentNotice = () => (
    <p className="development-notice">Development in Progress</p>
);

const EnvironmentsContent = () => {
    const [selectedEnv, setSelectedEnv] = useState<string | null>(null);
    const [descriptions, setDescriptions] = useState<Record<string, string>>({});
    const [isLoading, setIsLoading] = useState(false);

    const environments = {
        'The Sunspire & The Moonflow': {
            coords: { top: '30%', left: '65%' },
            imageUrl: 'https://images.unsplash.com/photo-1582283833890-48e2448375e3?q=80&w=1974&auto=format&fit=crop',
            stats: '9 Trails'
        },
        'The Ruins (The Lost City)': {
            coords: { top: '55%', left: '25%' },
            imageUrl: 'https://images.unsplash.com/photo-1543788934-8b61a7a0364d?q=80&w=1974&auto=format&fit=crop',
            stats: '6 Phases'
        },
        'The Base (The Termination)': {
            coords: { top: '78%', left: '75%' },
            imageUrl: 'https://images.unsplash.com/photo-1628189870503-b09e0839c435?q=80&w=1974&auto=format&fit=crop',
            stats: '3 Machines'
        }
    };

    const handleHotspotClick = async (name: string) => {
        setSelectedEnv(name);
        if (!descriptions[name]) {
            setIsLoading(true);
            try {
                const prompt = `Generate a cinematic, evocative description for a fantasy game environment called "${name}". Focus on its atmosphere, key landmarks, and the dangers that lurk within. Maximum 60 words.`;
                const response = await ai.models.generateContent({
                    model: 'gemini-2.5-flash',
                    contents: prompt,
                });
                setDescriptions(prev => ({ ...prev, [name]: response.text }));
            } catch (error) {
                console.error("Error fetching environment details:", error);
                setDescriptions(prev => ({ ...prev, [name]: "Could not load details. Please check your connection." }));
            } finally {
                setIsLoading(false);
            }
        }
    };

    const handleClose = () => {
        setSelectedEnv(null);
    };

    const currentEnv = selectedEnv ? environments[selectedEnv as keyof typeof environments] : null;

    return (
        <section className="environments-section">
            <h2>ENVIRONMENTS</h2>
            <DevelopmentNotice />
            <div className="interactive-map-container">
                <div className="map-background"></div>
                {Object.entries(environments).map(([name, { coords }]) => (
                    <button
                        key={name}
                        className="map-hotspot"
                        style={{ top: coords.top, left: coords.left }}
                        onClick={() => handleHotspotClick(name)}
                        aria-label={`Explore ${name}`}
                    >
                        <div className="hotspot-pulse"></div>
                        <span className="hotspot-label">{name}</span>
                    </button>
                ))}
            </div>

            <div className={`environment-modal ${selectedEnv ? 'is-active' : ''}`} role="dialog" aria-modal="true" aria-labelledby="env-modal-title">
                 <div className="modal-backdrop" onClick={handleClose}></div>
                 <div className="modal-content">
                    {currentEnv && selectedEnv && (
                        <>
                            <div className="modal-image" style={{ backgroundImage: `url(${currentEnv.imageUrl})` }}></div>
                            <div className="modal-text">
                                <h3 id="env-modal-title">{selectedEnv}</h3>
                                <p className="modal-stats">{currentEnv.stats}</p>
                                <div className="modal-description">
                                    {isLoading ? (
                                        <div className="mini-spinner"></div>
                                    ) : (
                                        <p>{descriptions[selectedEnv]}</p>
                                    )}
                                </div>
                            </div>
                        </>
                    )}
                    <button className="modal-close-btn" onClick={handleClose} aria-label="Close details">&times;</button>
                 </div>
            </div>
        </section>
    );
};


const ThemeContent = () => (
    <section>
        <h2>THEME</h2>
        <DevelopmentNotice />
        <div className="faction-showcase">
            <div className="faction-card aethelgard">
                <div className="faction-bg" style={{backgroundImage: `url('https://images.unsplash.com/photo-1585278787321-862a4d7b27a8?q=80&w=1964&auto=format&fit=crop')`}}></div>
                <div className="faction-content">
                    <div className="faction-emblem">
                         <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><path d="M50 2 L98 50 L50 98 L2 50 Z" strokeWidth="4" strokeLinejoin="round" fill="none" /></svg>
                    </div>
                    <h3>Own Nation: The Aethelgard Alliance</h3>
                    <p>
                        Survivors of the "Great Fracture," the Aethelgard Alliance are protectors of the Veridian Cradle—the last bastion of pure, life-sustaining energy. They fight to preserve a culture deeply connected to the natural world.
                    </p>
                </div>
            </div>
            <div className="faction-card xylos">
                 <div className="faction-bg" style={{backgroundImage: `url('https://images.unsplash.com/photo-1569705478443-7e3b54b6116a?q=80&w=1974&auto=format&fit=crop')`}}></div>
                <div className="faction-content">
                     <div className="faction-emblem">
                        <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><path d="M10 10 H90 V90 H10 Z M30 30 H70 V70 H30 Z M50 5 L50 95 M5 50 L95 50" strokeWidth="4" fill="none"/></svg>
                    </div>
                    <h3>Enemy Nation: The Xylos Imperium</h3>
                    <p>
                        Hailing from the toxic Ash-Wastes, the people of the Xylos Imperium are succumbing to a bio-mechanical blight. Their conquest is a desperate crusade to purge the blight and "perfect" all organic life.
                    </p>
                </div>
            </div>
        </div>
    </section>
);

const RolesContent = () => {
    const [flippedCard, setFlippedCard] = useState<string | null>(null);
    const [roleDetails, setRoleDetails] = useState<Record<string, { ability: string; quote: string }>>({});
    const [loadingStates, setLoadingStates] = useState<Record<string, boolean>>({});

    const roles = [
        { name: 'Detective', title: 'The Inspector', icon: <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>, bg: 'https://images.unsplash.com/photo-1581456495146-65a71b2c8e52?q=80&w=1974&auto=format&fit=crop' },
        { name: 'Map Analyst', title: 'The Navigator', icon: <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"></polygon></svg>, bg: 'https://images.unsplash.com/photo-1639762681057-408e52192e50?q=80&w=1932&auto=format&fit=crop' },
        { name: 'Sharpshooter', title: 'Gun Specialist', icon: <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="22" y1="12" x2="18" y2="12"></line><line x1="6" y1="12" x2="2" y2="12"></line><line x1="12" y1="6" x2="12" y2="2"></line><line x1="12" y1="22" x2="12" y2="18"></line></svg>, bg: 'https://images.unsplash.com/photo-1611651336492-0391d1e4919d?q=80&w=1949&auto=format&fit=crop' },
        { name: 'Medic & Food', title: 'Rescue Specialist', icon: <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><line x1="12" y1="8" x2="12" y2="16"></line><line x1="8" y1="12" x2="16" y2="12"></line></svg>, bg: 'https://images.unsplash.com/photo-1634129953998-3870d4a97b91?q=80&w=1932&auto=format&fit=crop' }
    ];

    const handleCardFlip = async (name: string) => {
        const isFlipping = flippedCard !== name;
        setFlippedCard(isFlipping ? name : null);

        if (isFlipping && !roleDetails[name]) {
            setLoadingStates(prev => ({ ...prev, [name]: true }));
            try {
                const prompt = `For a game character role "${name}", generate a short, cool-sounding special ability name (e.g., "Sixth Sense") and a short, memorable character quote (e.g., "The city always has a story to tell."). Format the response as JSON with keys "ability" and "quote".`;
                const response = await ai.models.generateContent({
                    model: 'gemini-2.5-flash',
                    contents: prompt,
                });

                // Clean up the response to extract JSON
                const jsonString = response.text.replace(/```json\n|\n```/g, '').trim();
                const parsedDetails = JSON.parse(jsonString);
                setRoleDetails(prev => ({ ...prev, [name]: parsedDetails }));
            } catch (error) {
                console.error("Error fetching role details:", error);
                setRoleDetails(prev => ({ ...prev, [name]: { ability: "Data Corrupted", quote: "Connection lost..." } }));
            } finally {
                setLoadingStates(prev => ({ ...prev, [name]: false }));
            }
        }
    };


    return (
        <section>
            <h2>ROLES</h2>
            <DevelopmentNotice />
            <div className="card-container">
                {roles.map(role => (
                    <div
                        key={role.name}
                        className={`dossier-card-container ${flippedCard === role.name ? 'is-flipped' : ''}`}
                        onClick={() => handleCardFlip(role.name)}
                        tabIndex={0}
                        role="button"
                        aria-pressed={flippedCard === role.name}
                    >
                        <div className="dossier-card">
                            {/* Front of the card */}
                            <div className="dossier-front" style={{backgroundImage: `url('${role.bg}')`}}>
                                <div className="role-icon-wrapper">{role.icon}</div>
                                <h3>{role.name}</h3>
                                <p className="dossier-title">{role.title}</p>
                            </div>

                            {/* Back of the card */}
                            <div className="dossier-back">
                                <h4>{role.title}</h4>
                                {loadingStates[role.name] ? (
                                    <div className="mini-spinner"></div>
                                ) : (
                                    <div className="dossier-details">
                                        <p><strong>Ability:</strong> {roleDetails[role.name]?.ability}</p>
                                        <p className="dossier-quote">"{roleDetails[role.name]?.quote}"</p>
                                    </div>
                                )}
                                <p className="dossier-prompt">Click to flip back</p>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </section>
    );
};

const WeaponSectorContent = () => {
    const [activeTab, setActiveTab] = useState('Sunspire');
    const [descriptions, setDescriptions] = useState<Record<string, string>>({});

    const weapons = {
        'Sunspire': [ 'No Weapon (Stealth)', 'Archery', 'Next Level Entry + Katana'],
        'Ruins': ['Research Pistol', 'Guns'],
        'Base': ['Grenades', 'Launchers']
    };
    
    const weaponIcons : Record<string, React.ReactNode> = {
        'Stealth': <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle><line x1="1" y1="1" x2="23" y2="23"></line></svg>,
        'Archery': <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s-8-4.5-8-11.5S12 2 12 2s8 4.5 8 8.5c0 7-8 11.5-8 11.5z"></path></svg>,
        'Katana': <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 2l10 10-2.5 2.5L2 2zM12 12l10 10"></path></svg>,
        'Pistol': <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15l-6-6-3 3-6-6"></path><path d="M3 21l6-6"></path></svg>,
        'Gun': <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 10c0-1.1-.9-2-2-2h-1.5c-1.1 0-2 .9-2 2v4c0 1.1.9 2 2 2H16c1.1 0 2-.9 2-2v-4zM2 12h10M12 8l4 4-4 4"></path></svg>,
        'Grenade': <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><path d="M12 12L16 8M12 12L16 16M12 12L8 8M12 12L8 16"></path></svg>,
        'Launcher': <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 12h20M12 2v20"></path><circle cx="12" cy="12" r="3"></circle></svg>,
    }

    const getIconForWeapon = (weaponName: string) => {
        if (weaponName.includes('Stealth')) return weaponIcons['Stealth'];
        if (weaponName.includes('Archery')) return weaponIcons['Archery'];
        if (weaponName.includes('Katana')) return weaponIcons['Katana'];
        if (weaponName.includes('Pistol')) return weaponIcons['Pistol'];
        if (weaponName.includes('Guns')) return weaponIcons['Gun'];
        if (weaponName.includes('Grenades')) return weaponIcons['Grenade'];
        if (weaponName.includes('Launchers')) return weaponIcons['Launcher'];
        return <></>;
    };

    const handleMouseEnter = async (weapon: string) => {
        if (!descriptions[weapon]) {
            try {
                const prompt = `Generate a very short, punchy tooltip description (max 10 words) for a game weapon: "${weapon}".`;
                const response = await ai.models.generateContent({
                    model: 'gemini-2.5-flash',
                    contents: prompt,
                });
                setDescriptions(prev => ({...prev, [weapon]: response.text}));
            } catch (error) {
                console.error("Error fetching weapon description:", error);
                 setDescriptions(prev => ({...prev, [weapon]: "No data available."}));
            }
        }
    };
    
    return (
        <section>
            <h2>WEAPON SECTOR</h2>
            <DevelopmentNotice />
            <div className="armory-container">
                <div className="armory-tabs" role="tablist">
                    <button role="tab" aria-selected={activeTab === 'Sunspire'} onClick={() => setActiveTab('Sunspire')}>The Sunspire</button>
                    <button role="tab" aria-selected={activeTab === 'Ruins'} onClick={() => setActiveTab('Ruins')}>The Ruins</button>
                    <button role="tab" aria-selected={activeTab === 'Base'} onClick={() => setActiveTab('Base')}>The Base</button>
                </div>
                <div className="armory-content">
                    {Object.entries(weapons).map(([tab, weaponList]) => (
                         <div key={tab} className={`weapon-list ${activeTab === tab ? 'is-active' : ''}`} role="tabpanel">
                            {weaponList.map(weapon => (
                                <div key={weapon} className="weapon-item" onMouseEnter={() => handleMouseEnter(weapon)}>
                                    <div className="weapon-icon">{getIconForWeapon(weapon)}</div>
                                    <span className="weapon-name">{weapon}</span>
                                    <div className="weapon-tooltip">{descriptions[weapon] || 'Loading...'}</div>
                                </div>
                            ))}
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

type ContactCardProps = {
    name: string;
    phone: string;
    email: string;
};

const ContactCard = ({ name, phone, email }: ContactCardProps) => (
    <div className="contact-data-file">
        <div className="data-header">
             <div className="contact-icon" aria-hidden="true">
                 <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
             </div>
             <h3>// OPERATIVE: {name}</h3>
        </div>
        <div className="data-content">
            <p><span className="data-label">// COMMS-LINK:</span> <a href={`tel:${phone}`}>{phone}</a></p>
            <p><span className="data-label">// DATA-STREAM:</span> <a href={`mailto:${email}`}>{email}</a></p>
        </div>
    </div>
);

const ContactContent = () => (
    <section>
        <h2>CONTACT</h2>
        <DevelopmentNotice />
        <div className="operatives-list">
            <ContactCard name="Manoj Kumar" phone="9618605978" email="bmanojkumar2976@gmail.com" />
            <ContactCard name="Durga Prasad" phone="9398519935" email="kumariprasad737@gmail.com" />
        </div>
    </section>
);


const Content = ({ activeView }: { activeView: View }) => {
    switch (activeView) {
        case 'ENVIRONMENTS':
            return <EnvironmentsContent />;
        case 'THEME':
            return <ThemeContent />;
        case 'ROLES':
            return <RolesContent />;
        case 'WEAPON SECTOR':
            return <WeaponSectorContent />;
        case 'CONTACT':
            return <ContactContent />;
        default:
            return null;
    }
};

const Footer = () => (
    <footer className="footer" role="contentinfo">
        <p>© {new Date().getFullYear()} Nations at War</p>
    </footer>
);

const sectionIcons: Record<View, React.ReactNode> = {
    'ENVIRONMENTS': <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>,
    'THEME': <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="2" y1="12" x2="22" y2="12"></line><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path></svg>,
    'ROLES': <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>,
    'WEAPON SECTOR': <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="22" y1="12" x2="18" y2="12"></line><line x1="6" y1="12" x2="2" y2="12"></line><line x1="12" y1="6" x2="12" y2="2"></line><line x1="12" y1="22" x2="12" y2="18"></line></svg>,
    'CONTACT': <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><line x1="19" y1="8" x2="19" y2="14"></line><line x1="22" y1="11" x2="16" y2="11"></line></svg>
};


const App = () => {
    const [expandedView, setExpandedView] = useState<View | null>(null);
    const [isIntroActive, setIsIntroActive] = useState(true);
    const views: View[] = ['ENVIRONMENTS', 'THEME', 'ROLES', 'WEAPON SECTOR', 'CONTACT'];

    useEffect(() => {
        const timer = setTimeout(() => setIsIntroActive(false), 2000);
        return () => clearTimeout(timer);
    }, []);

    const handleExpand = useCallback((view: View) => {
        if (!expandedView) {
            setExpandedView(view);
        }
    }, [expandedView]);

    const handleCollapse = useCallback((e?: React.MouseEvent) => {
        if (e) e.stopPropagation();
        setExpandedView(null);
    }, []);

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                handleCollapse();
            }

            if (!expandedView && e.key >= '1' && e.key <= '9') {
                const index = parseInt(e.key, 10) - 1;
                if (views[index]) {
                    handleExpand(views[index]);
                }
            }
        };

        window.addEventListener('keydown', handleKeyDown);

        return () => {
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [expandedView, handleExpand, handleCollapse, views]);


    return (
        <div className={`app-container ${isIntroActive ? 'intro-active' : ''}`}>
            <Header onTitleClick={handleCollapse} />
            <div className={`sections-wrapper ${expandedView ? 'expanded-mode' : ''}`}>
                {views.map((view) => (
                    <section
                        key={view}
                        className={`section section-${view.toLowerCase().replace(/ /g, '-')} ${expandedView === view ? 'expanded' : ''} ${expandedView && expandedView !== view ? 'collapsed' : ''}`}
                        onClick={() => handleExpand(view)}
                        aria-label={`Expand ${view} section`}
                        tabIndex={!expandedView ? 0 : -1}
                    >
                        <div className="section-content-wrapper">
                             <button
                                className="close-btn"
                                onClick={handleCollapse}
                                aria-label="Close section"
                             >
                                &times;
                             </button>
                             <div className="section-content">
                                {expandedView === view && <Content activeView={view} />}
                                <Footer />
                             </div>
                        </div>
                         <div className="section-home-content">
                            <div className="section-icon">{sectionIcons[view]}</div>
                             <h2 className="section-title" aria-label={view} data-text={view}>
                                {view}
                            </h2>
                        </div>
                        <div className="loading-container" aria-hidden="true">
                            <div className="spinner"></div>
                        </div>
                    </section>
                ))}
            </div>
        </div>
    );
};

const container = document.getElementById('root');
if (container) {
    const root = createRoot(container);
    root.render(<App />);
}