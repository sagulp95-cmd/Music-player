document.addEventListener('DOMContentLoaded', () => {
    // Navigation Logic
    const navButtons = document.querySelectorAll('aside nav .neumo-btn');
    const contentArea = document.getElementById('content-area');
    const searchInput = document.querySelector('.search-bar input');

    // Navigation History
    let navigationHistory = [];
    let isBackNav = false;

    window.goBack = function () {
        if (navigationHistory.length > 1) {
            // Remove current page
            navigationHistory.pop();
            // Get previous page
            const previousPage = navigationHistory.pop();

            isBackNav = true;
            loadContent(previousPage);
            isBackNav = false;
        } else {
            // Default fallback
            loadContent('Home');
        }
    }

    // Check User Session
    const user = JSON.parse(localStorage.getItem('beatbox_user'));
    if (user) {
        updateUIForUser(user);
    }

    function updateUIForUser(user) {
        // Update Sidebar Login button to Logout
        // Update Sidebar Login button to Logout
        const loginBtn = document.querySelector('aside .auth-area .neumo-btn:first-child');
        if (loginBtn) {
            loginBtn.innerHTML = '<i class="fas fa-sign-out-alt"></i> Logout';
            loginBtn.href = "#";
            loginBtn.onclick = (e) => { e.preventDefault(); logout(); };

            // Remove Signup button if present
            const signupBtn = document.querySelector('aside .auth-area .neumo-btn:last-child');
            if (signupBtn && signupBtn !== loginBtn) signupBtn.style.display = 'none';
        }

        // Update Top Bar Profile
        // Ensure we have a place for it, or append it
        const topBar = document.querySelector('.search-bar').parentElement; // top container
        // Creating a profile display if likely not there or to replace generic
        // Assuming simple append for now or finding existing profile icon

        // Let's create a User Welcome in the sidebar top or replace the Sidebar Brand for fun, 
        // OR better, just add a user section in Sidebar
        const sidebarHeader = document.querySelector('aside .logo-area');
        if (sidebarHeader) {
            const userDiv = document.createElement('div');
            userDiv.className = 'user-profile-mini';
            userDiv.style.marginTop = '20px';
            userDiv.style.display = 'flex';
            userDiv.style.alignItems = 'center';
            userDiv.style.gap = '10px';
            userDiv.style.cursor = 'pointer'; // Make it look clickable
            userDiv.onclick = () => loadContent('Profile'); // Add Click Listener
            userDiv.innerHTML = `
                <img src="${user.avatar || 'https://ui-avatars.com/api/?name=User'}" style="width: 40px; height: 40px; border-radius: 50%; box-shadow: var(--neumo-out);">
                <div>
                   <div style="font-weight:bold; font-size:0.9rem;">${user.name || 'User'}</div>
                   <!-- Removed Premium Member Text -->
                </div>
            `;
            sidebarHeader.parentNode.insertBefore(userDiv, sidebarHeader.nextSibling);
        }

        // Update Top Bar Profile
        const topBarProfileContainer = document.querySelector('.user-profile');
        if (topBarProfileContainer) {
            const existingProfile = topBarProfileContainer.querySelector('.top-bar-user');
            if (existingProfile) existingProfile.remove();

            const profileHtml = `
                <div class="top-bar-user flex-center" style="gap: 15px; cursor: pointer;" onclick="loadContent('Profile')">
                     <button class="neumo-btn icon-btn">
                        <i class="fas fa-bell"></i>
                    </button>
                    <div class="avatar neumo-card flex-center" style="width: 40px; height: 40px; border-radius: 50%; overflow: hidden;">
                        <img src="${user.avatar || 'https://ui-avatars.com/api/?name=User'}" style="width: 100%; height: 100%; object-fit: cover;">
                    </div>
                </div>
            `;
            topBarProfileContainer.insertAdjacentHTML('beforeend', profileHtml);
        }

        // Hide Top Login Button when logged in
        const topLoginBtn = document.querySelector('.top-login-btn');
        if (topLoginBtn) topLoginBtn.style.display = 'none';
    }

    // --- Logout & Theme Logic ---
    // Save Profile Changes
    window.saveProfile = function () {
        const nameInput = document.getElementById('edit-name');
        const avatarInput = document.getElementById('edit-avatar');

        if (!nameInput) return;

        let user = JSON.parse(localStorage.getItem('beatbox_user'));
        if (user) {
            user.name = nameInput.value;
            user.avatar = avatarInput.value;
            localStorage.setItem('beatbox_user', JSON.stringify(user));

            // Update UI
            updateUIForUser(user);
            showToast("Profile Updated!");

            // Reload page view to reflect changes
            loadContent('Profile');
        }
    }

    // --- Logout & Theme Logic ---
    window.logout = function () {
        localStorage.removeItem('beatbox_user');
        window.location.reload();
    }

    // Theme Toggle
    window.toggleTheme = function () {
        const body = document.body;
        const isDark = body.classList.contains('dark-mode');
        if (!isDark) {
            body.classList.add('dark-mode');
            document.documentElement.style.setProperty('--bg-color', '#2d3436');
            document.documentElement.style.setProperty('--text-main', '#dfe6e9');
            document.documentElement.style.setProperty('--text-secondary', '#b2bec3');
            document.documentElement.style.setProperty('--neumo-out', '-5px -5px 10px rgba(60,60,60,0.5), 5px 5px 10px rgba(0,0,0,0.3)');
            document.documentElement.style.setProperty('--neumo-in', 'inset -5px -5px 10px rgba(60,60,60,0.5), inset 5px 5px 10px rgba(0,0,0,0.3)');
        } else {
            body.classList.remove('dark-mode');
            document.documentElement.style.setProperty('--bg-color', '#e0e5ec');
            document.documentElement.style.setProperty('--text-main', '#4a4a4a');
            document.documentElement.style.setProperty('--text-secondary', '#888');
            document.documentElement.style.setProperty('--neumo-out', '9px 9px 16px rgb(163,177,198,0.6), -9px -9px 16px rgba(255,255,255, 0.5)');
            document.documentElement.style.setProperty('--neumo-in', 'inset 6px 6px 10px 0 rgba(163,177,198, 0.7), inset -6px -6px 10px 0 rgba(255,255,255, 0.8)');
        }
        showToast(isDark ? 'Light Mode Enabled' : 'Dark Mode Enabled');
    };

    // Player Elements
    const audioPlayer = new Audio();
    const playBtn = document.querySelector('.fa-play').closest('.neumo-btn');
    const playIcon = playBtn.querySelector('i');
    const progressBar = document.getElementById('progress-slider');
    const currTimeElem = document.querySelector('.progress-area span:first-child');
    const totalTimeElem = document.querySelector('.progress-area span:last-child');
    const playerTitle = document.querySelector('.song-info h4');
    const playerArtist = document.querySelector('.song-info p');
    const playerArt = document.querySelector('.song-info .album-art');

    let currentSongIndex = 0;
    let isPlaying = false;

    // Liked Songs Persistence
    let likedSongs = JSON.parse(localStorage.getItem('beatbox_liked_songs')) || [];

    // Clear legacy URLs on startup to ensure we get fresh Saavn links
    likedSongs.forEach(s => { s.url = ''; });

    function saveLikedSongs() {
        localStorage.setItem('beatbox_liked_songs', JSON.stringify(likedSongs));
    }

    // Downloaded Songs Persistence (Cloud System)
    let downloadedSongs = JSON.parse(localStorage.getItem('beatbox_downloads')) || [];

    function saveDownloadedSongs() {
        localStorage.setItem('beatbox_downloads', JSON.stringify(downloadedSongs));
    }

    // Custom Playlist Persistence
    let myPlaylist = JSON.parse(localStorage.getItem('beatbox_my_playlist')) || [];

    // Followed Artists Persistence
    window.followedArtists = JSON.parse(localStorage.getItem('beatbox_followed_artists')) || [];

    // Artist Data by Language
    const languageArtists = {
        'Tamil': ['Anirudh', 'A.R. Rahman', 'Yuvan', 'Sid Sriram', 'Harris Jayaraj'],
        'Hindi': ['Arijit Singh', 'Neha Kakkar', 'Badshah', 'Shreya Ghoshal', 'Jubin Nautiyal'],
        'English': ['Justin Bieber', 'Taylor Swift', 'The Weeknd', 'Ariana Grande', 'Ed Sheeran'],
        'Punjabi': ['Diljit Dosanjh', 'AP Dhillon', 'Guru Randhawa', 'Sidhu Moose Wala', 'Karan Aujla'],
        'Telugu': ['Sid Sriram', 'Thaman S', 'Devi Sri Prasad', 'Anirudh', 'Armaan Malik'],
        'Malayalam': ['Vineeth Sreenivasan', 'Gopi Sundar', 'Shaan Rahman', 'Sushin Shyam', 'Hesham Abdul Wahab'],
        'Marathi': ['Ajay-Atul', 'Avadhoot Gupte', 'Swapnil Bandodkar', 'Bela Shende', 'Adarsh Shinde'],
        'Gujarati': ['Darshan Raval', 'Sachin-Jigar', 'Geeta Rabari', 'Kinjal Dave', 'Osman Mir'],
        'Bengali': ['Arijit Singh', 'Shreya Ghoshal', 'Anupam Roy', 'Jeet Gannguli', 'Rupam Islam'],
        'Kannada': ['Vijay Prakash', 'Arjun Janya', 'Sanjith Hegde', 'Armaan Malik', 'Sid Sriram']
    };

    // Artist Image Map
    const artistImages = {
        // Tamil
        'Anirudh': 'https://c.saavncdn.com/artists/Anirudh_Ravichander_002_20230622105151_500x500.jpg',
        'A.R. Rahman': 'https://c.saavncdn.com/artists/AR_Rahman_002_20210120084555_500x500.jpg',
        'Yuvan': 'https://c.saavncdn.com/artists/Yuvan_Shankar_Raja_002_20200827125340_500x500.jpg',
        'Sid Sriram': 'https://c.saavncdn.com/artists/Sid_Sriram_002_20230627063428_500x500.jpg',
        'Harris Jayaraj': 'https://c.saavncdn.com/artists/Harris_Jayaraj_002_20200515152528_500x500.jpg',
        'G.V. Prakash': 'https://c.saavncdn.com/artists/G_V_Prakash_Kumar_500x500.jpg',
        'HipHop Tamizha': 'https://c.saavncdn.com/artists/Hiphop_Tamizha_500x500.jpg',
        'Santhosh Narayanan': 'https://c.saavncdn.com/artists/Santhosh_Narayanan_500x500.jpg',
        // Hindi
        'Arijit Singh': 'https://c.saavncdn.com/artists/Arijit_Singh_002_20230323062310_500x500.jpg',
        'Neha Kakkar': 'https://c.saavncdn.com/artists/Neha_Kakkar_006_20201118110243_500x500.jpg',
        'Badshah': 'https://c.saavncdn.com/artists/Badshah_005_20231020072049_500x500.jpg',
        'Shreya Ghoshal': 'https://c.saavncdn.com/artists/Shreya_Ghoshal_004_20230324103135_500x500.jpg',
        'Jubin Nautiyal': 'https://c.saavncdn.com/artists/Jubin_Nautiyal_002_20220623120146_500x500.jpg',
        // English
        'Justin Bieber': 'https://c.saavncdn.com/artists/Justin_Bieber_500x500.jpg',
        'Taylor Swift': 'https://c.saavncdn.com/artists/Taylor_Swift_002_20200424103947_500x500.jpg',
        'The Weeknd': 'https://c.saavncdn.com/artists/The_Weeknd_002_20200424103947_500x500.jpg',
        'Ariana Grande': 'https://c.saavncdn.com/artists/Ariana_Grande_002_20201118110303_500x500.jpg',
        'Ed Sheeran': 'https://c.saavncdn.com/artists/Ed_Sheeran_500x500.jpg',
        'Rema': 'https://c.saavncdn.com/artists/Rema_002_20200522105151_500x500.jpg',
        // Punjabi
        'Diljit Dosanjh': 'https://c.saavncdn.com/artists/Diljit_Dosanjh_005_20231025072041_500x500.jpg',
        'AP Dhillon': 'https://c.saavncdn.com/artists/AP_Dhillon_002_20220614130026_500x500.jpg',
        'Guru Randhawa': 'https://c.saavncdn.com/artists/Guru_Randhawa_004_20230324102830_500x500.jpg',
        'Sidhu Moose Wala': 'https://c.saavncdn.com/artists/Sidhu_Moose_Wala_002_20220614130006_500x500.jpg',
        'Karan Aujla': 'https://c.saavncdn.com/artists/Karan_Aujla_002_20231005080004_500x500.jpg',
        // Telugu
        'Thaman S': 'https://c.saavncdn.com/artists/Thaman_S_002_20200609095624_500x500.jpg',
        'Devi Sri Prasad': 'https://c.saavncdn.com/artists/Devi_Sri_Prasad_003_20210212085734_500x500.jpg',
        'Armaan Malik': 'https://c.saavncdn.com/artists/Armaan_Malik_004_20201015112526_500x500.jpg',
        // Other
        'Vineeth Sreenivasan': 'https://c.saavncdn.com/artists/Vineeth_Sreenivasan_002_20210609072935_500x500.jpg',
        'Gopi Sundar': 'https://c.saavncdn.com/artists/Gopi_Sundar_002_20200515152528_500x500.jpg',
        'Ajay-Atul': 'https://c.saavncdn.com/artists/Ajay-Atul_002_20210212085734_500x500.jpg',
        'Darshan Raval': 'https://c.saavncdn.com/artists/Darshan_Raval_005_20210107084535_500x500.jpg',
        'Sachin-Jigar': 'https://c.saavncdn.com/artists/Sachin-Jigar_002_20210419080004_500x500.jpg',
        'Anupam Roy': 'https://c.saavncdn.com/artists/Anupam_Roy_002_20200827125340_500x500.jpg',
        'Vijay Prakash': 'https://c.saavncdn.com/artists/Vijay_Prakash_003_20210618080237_500x500.jpg',
        'Arjun Janya': 'https://c.saavncdn.com/artists/Arjun_Janya_002_20200624090004_500x500.jpg',
        'Sanjith Hegde': 'https://c.saavncdn.com/artists/Sanjith_Hegde_002_20191216091219_500x500.jpg'
    };

    // Real Audio Data (Tamil Songs)
    const songs = [
        {
            title: 'Naa Ready',
            artist: 'Anirudh Ravichander',
            language: 'Tamil',
            url: '',
            cover: 'https://c.saavncdn.com/260/Leo-Tamil-2023-20231019101140-500x500.jpg'
        },
        {
            title: 'Hukum - Jailer',
            artist: 'Anirudh Ravichander',
            language: 'Tamil',
            url: '',
            cover: 'https://c.saavncdn.com/565/Jailer-Tamil-2023-20230718114639-500x500.jpg'
        },
        {
            title: 'Mallipoo',
            artist: 'A.R. Rahman',
            language: 'Tamil',
            url: '',
            cover: 'https://c.saavncdn.com/004/Vendhu-Thanindhathu-Kaadu-Tamil-2022-20220917154226-500x500.jpg'
        },
        {
            title: 'Kaavaalaa',
            artist: 'Anirudh, Shilpa Rao',
            language: 'Tamil',
            url: '',
            cover: 'https://c.saavncdn.com/565/Jailer-Tamil-2023-20230718114639-500x500.jpg'
        },
        {
            title: 'Nira',
            artist: 'Sid Sriram',
            language: 'Tamil',
            url: '',
            cover: 'https://c.saavncdn.com/393/Takkar-Tamil-2022-20220712163353-500x500.jpg'
        },
        {
            title: 'Tum Tum',
            artist: 'Thaman S',
            language: 'Tamil',
            url: '',
            cover: 'https://c.saavncdn.com/758/Enemy-Tamil-2021-20211019173909-500x500.jpg'
        },
        {
            title: 'Badass',
            artist: 'Anirudh Ravichander',
            language: 'Tamil',
            url: '',
            cover: 'https://c.saavncdn.com/260/Leo-Tamil-2023-20231019101140-500x500.jpg'
        },
        {
            title: 'Ranjithame',
            artist: 'Vijay, M.M. Manasi',
            language: 'Tamil',
            url: '',
            cover: 'https://c.saavncdn.com/832/Varisu-Tamil-2023-20230113144813-500x500.jpg'
        },
        {
            title: 'Arabic Kuthu',
            artist: 'Anirudh, Jonita Gandhi',
            language: 'Tamil',
            url: '',
            cover: 'https://c.saavncdn.com/974/Beast-Tamil-2022-20220413123806-500x500.jpg'
        },
        {
            title: 'Vaathi Coming',
            artist: 'Anirudh Ravichander',
            language: 'Tamil',
            url: '',
            cover: 'https://c.saavncdn.com/797/Master-Tamil-2020-20200316165509-500x500.jpg'
        },
        // Hindi Songs
        {
            title: 'Kesariya',
            artist: 'Arijit Singh',
            language: 'Hindi',
            url: '',
            cover: 'https://c.saavncdn.com/191/Kesariya-From-Brahmastra-Hindi-2022-20220717092820-500x500.jpg'
        },
        {
            title: 'Jhoome Jo Pathaan',
            artist: 'Arijit Singh, Sukriti Kakar',
            language: 'Hindi',
            url: '',
            cover: 'https://c.saavncdn.com/807/Pathaan-Hindi-2022-20221222104158-500x500.jpg'
        },
        {
            title: 'Chaleya',
            artist: 'Arijit Singh, Shilpa Rao',
            language: 'Hindi',
            url: '',
            cover: 'https://c.saavncdn.com/026/Jawan-Hindi-2023-20230907150409-500x500.jpg'
        },
        {
            title: 'Apna Bana Le',
            artist: 'Arijit Singh, Sachin-Jigar',
            language: 'Hindi',
            url: '',
            cover: 'https://c.saavncdn.com/815/Bhediya-Hindi-2022-20230616144723-500x500.jpg'
        },
        {
            title: 'Maan Meri Jaan',
            artist: 'King',
            language: 'Hindi',
            url: '',
            cover: 'https://c.saavncdn.com/734/Champagne-Talk-Hindi-2022-20221008011916-500x500.jpg'
        },
        // English Songs
        {
            title: 'Stay',
            artist: 'The Kid LAROI, Justin Bieber',
            language: 'English',
            url: '',
            cover: 'https://c.saavncdn.com/628/Stay-English-2021-20210706222718-500x500.jpg'
        },
        {
            title: 'Blinding Lights',
            artist: 'The Weeknd',
            language: 'English',
            url: '',
            cover: 'https://c.saavncdn.com/668/After-Hours-English-2020-20200320072049-500x500.jpg'
        },
        {
            title: 'Shape of You',
            artist: 'Ed Sheeran',
            language: 'English',
            url: '',
            cover: 'https://c.saavncdn.com/126/Shape-of-You-English-2017-20170106004653-500x500.jpg'
        },
        {
            title: 'Peaches',
            artist: 'Justin Bieber',
            language: 'English',
            url: '',
            cover: 'https://c.saavncdn.com/712/Justice-English-2021-20210319084050-500x500.jpg'
        },
        {
            title: 'Calm Down',
            artist: 'Rema, Selena Gomez',
            language: 'English',
            url: '',
            cover: 'https://c.saavncdn.com/106/Calm-Down-with-Selena-Gomez-English-2022-20240103131349-500x500.jpg'
        }
    ];

    // Initial Load
    loadContent('Home');
    loadSong(0); // Load first song metadata

    // Auto-Fetch New Trending Songs
    async function fetchDynamicMusic() {
        console.log("Fetching dynamic music...");
        const queries = [
            { q: 'Trending Tamil 2025', lang: 'Tamil' },
            { q: 'Top Hindi 2025', lang: 'Hindi' },
            { q: 'Global Hits 2025', lang: 'English' },
            { q: 'Trending Punjabi 2025', lang: 'Punjabi' },
            { q: 'Top Telugu 2025', lang: 'Telugu' },
            { q: 'Trending Malayalam 2025', lang: 'Malayalam' },
            { q: 'Top Marathi 2025', lang: 'Marathi' },
            { q: 'Trending Gujarati 2025', lang: 'Gujarati' },
            { q: 'Top Bengali 2025', lang: 'Bengali' },
            { q: 'Trending Kannada 2025', lang: 'Kannada' }
        ];

        // Filter queries based on user prefs if available to save bandwidth
        const userPrefs = JSON.parse(localStorage.getItem('beatbox_preferences')) || [];
        const activeQueries = userPrefs.length > 0
            ? queries.filter(q => userPrefs.includes(q.lang))
            : queries.slice(0, 3); // Default to first 3 if no prefs

        for (const queryObj of activeQueries) {
            try {
                const res = await fetch(`https://saavn.sumit.co/api/search/songs?query=${encodeURIComponent(queryObj.q)}&limit=8`);
                const data = await res.json();

                if (data.success && data.data && data.data.results) {
                    data.data.results.forEach(result => {
                        // Check for duplicates
                        if (!songs.some(s => s.title === result.name)) {
                            // Select high-quality image
                            const img = result.image && result.image.length > 0 ? result.image[result.image.length - 1].link : 'https://picsum.photos/500/500';

                            songs.push({
                                title: result.name,
                                artist: result.primaryArtists || result.singers || 'Unknown Artist',
                                language: queryObj.lang,
                                url: '', // Will be resolved by getFreshSongUrl
                                cover: img,
                                id: result.id // Store ID for faster playback
                            });
                        }
                    });
                }
            } catch (e) {
                console.error("Error fetching dynamic songs:", e);
            }
        }

        console.log("Updated songs list:", songs);
        // Refresh Home if currently on Home
        if (!isBackNav && document.querySelector('.hero')) loadContent('Home');
    }

    // Call the auto-fetch
    fetchDynamicMusic();

    navButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            navButtons.forEach(b => b.classList.remove('active'));
            const targetBtn = e.target.closest('.neumo-btn');
            targetBtn.classList.add('active');
            const btnText = targetBtn.innerText.trim();
            loadContent(btnText);
        });
    });

    function loadContent(sectionName) {
        // Add to history if not a back navigation
        if (!isBackNav) {
            // Avoid duplicates if clicking same link twice
            if (navigationHistory.length === 0 || navigationHistory[navigationHistory.length - 1] !== sectionName) {
                navigationHistory.push(sectionName);
            }
        }

        let html = '';

        if (sectionName.includes('Home')) {
            // Filter by language
            const preferences = JSON.parse(localStorage.getItem('beatbox_preferences')) || [];

            // Map songs to preserve original index
            let availableSongs = songs.map((s, i) => ({ ...s, originalIndex: i }));

            // 1. Build Hero Section (Generic or Top Lang)
            const heroTitle = preferences.length > 0 ? `Your Music Mix` : 'Top Hits';

            html += `
                <div class="hero neumo-card" style="width: 100%; height: 250px; border-radius: 20px; display: flex; align-items: center; justify-content: center; margin-bottom: 30px; background: url('https://picsum.photos/800/250?random=1') center/cover; position: relative;">
                    <div style="position: absolute; top:0; left:0; width:100%; height:100%; background: linear-gradient(to right, rgba(224,229,236,0.9), transparent); border-radius: 20px;"></div>
                    <div style="position: relative; z-index: 1; padding: 30px; width: 100%;">
                        <h1 style="font-size: 3rem; margin-bottom: 10px;">${heroTitle}</h1>
                        <p style="margin-bottom: 20px;">Curated just for you based on your preferences.</p>
                        <button class="neumo-btn" onclick="playSong(${availableSongs[0]?.originalIndex || 0})" style="padding: 10px 25px; color: var(--accent-color);">Listen Now</button>
                    </div>
                </div>
            `;

            // 2. Build Language Sections
            const displayLanguages = preferences.length > 0 ? preferences : ['Tamil', 'Hindi', 'English'];

            displayLanguages.forEach(lang => {
                const langSongs = availableSongs.filter(s => s.language === lang);

                if (langSongs.length > 0) {
                    const cardsHtml = langSongs.slice(0, 10).map(s => createSongCard(s.originalIndex)).join('');

                    html += `
                        <h3 style="margin-bottom: 20px;">${lang} Trending</h3>
                        <div style="display: flex; gap: 20px; overflow-x: auto; padding-bottom: 20px; margin-bottom: 30px; scrollbar-width: thin;">
                            ${cardsHtml}
                        </div>
                    `;
                }
            });

            // 3. Fallback if no songs found at all for selected langs
            if (displayLanguages.every(lang => availableSongs.filter(s => s.language === lang).length === 0)) {
                html += `<div style="text-align:center; padding: 20px;">Fetching latest songs... Please wait a moment.</div>`;
            }

            // 4. Categorized Artists by Language
            displayLanguages.forEach(lang => {
                if (languageArtists[lang]) {
                    const artistList = languageArtists[lang].map(name => createArtistCard(name)).join('');

                    html += `
                        <h3 style="margin-bottom: 20px;">Top ${lang} Artists</h3>
                        <div style="display: flex; gap: 20px; overflow-x: auto; padding-bottom: 20px; margin-bottom: 30px; scrollbar-width: thin;">
                            ${artistList}
                        </div>
                    `;
                }
            });
        } else if (sectionName.includes('New Releases')) {
            html = `
                <h2 style="margin-bottom: 30px;">New Releases (Tamil)</h2>
                <div style="display: flex; flex-direction: column; gap: 15px;">
                    ${createSongRow(0)}
                    ${createSongRow(1)}
                    ${createSongRow(2)}
                    ${createSongRow(3)}
                    ${createSongRow(5)}
                    ${createSongRow(6)}
                    ${createSongRow(7)}
                    ${createSongRow(8)}
                    ${createSongRow(9)}
                </div>
            `;
        } else if (sectionName.includes('Top Artists')) {
            html = `
                <h2 style="margin-bottom: 30px;">Top Artists</h2>
                <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 25px; padding-bottom: 20px;">
                    ${createArtistCard('Anirudh')}
                    ${createArtistCard('A.R. Rahman')}
                    ${createArtistCard('Yuvan')}
                    ${createArtistCard('Sid Sriram')}
                    ${createArtistCard('Harris Jayaraj')}
                    ${createArtistCard('G.V. Prakash')}
                    ${createArtistCard('HipHop Tamizha')}
                    ${createArtistCard('Santhosh Narayanan')}
                </div>
            `;
        } else if (sectionName.includes('Downloads')) {
            const downloadsList = downloadedSongs.map((s, i) => {
                const globalIndex = songs.findIndex(gs => gs.title === s.title);
                if (globalIndex !== -1) return createSongRow(globalIndex);
                return `<div style="padding:15px;">${s.title} (Local)</div>`;
            }).join('');

            html = `
                <h2 style="margin-bottom: 30px;">Cloud Downloads</h2>
                <p style="margin-bottom: 20px; color: var(--text-secondary);">Your offline collection.</p>
                <div style="display: flex; flex-direction: column; gap: 15px;">
                    ${downloadsList.length > 0 ? downloadsList : '<div style="padding:20px; text-align:center;">No downloads yet.</div>'}
                </div>
            `;
        } else if (sectionName.includes('Liked Songs') || sectionName.includes('Playlists')) {
            html = `
                <h2 style="margin-bottom: 30px;">${sectionName}</h2>
                <div style="display: flex; flex-direction: column; gap: 15px;">
                    ${createSongRow(3)}
                    ${createSongRow(4)}
                </div>
            `;
        } else if (sectionName.includes('Premium')) {
            html = `
                <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; padding-top: 20px;">
                    <h1 style="margin-bottom: 10px;">Go Premium</h1>
                    <p style="margin-bottom: 40px; color: var(--text-secondary);">Unlock Full Songs (Current mode: 30s Cloud Preview)</p>
                    <div style="display: flex; gap: 30px; flex-wrap: wrap; justify-content: center;">
                        <div class="neumo-card" style="padding: 40px; width: 300px; display: flex; flex-direction: column; align-items: center;">
                            <h3>Monthly</h3>
                            <h2 style="color: var(--accent-color); font-size: 3rem; margin: 20px 0;">99</h2>
                            <button class="neumo-btn" onclick="loadContent('Payment|Monthly|99')" style="padding: 12px 30px; width: 100%;">Select Plan</button>
                        </div>
                        <div class="neumo-card" style="padding: 40px; width: 300px; display: flex; flex-direction: column; align-items: center; border: 2px solid var(--accent-color);">
                            <h3>Yearly</h3>
                            <h2 style="color: var(--accent-color); font-size: 3rem; margin: 20px 0;">199</h2>
                            <button class="neumo-btn active" onclick="loadContent('Payment|Yearly|199')" style="padding: 12px 30px; width: 100%; color: var(--accent-color);">Select Plan</button>
                        </div>
                    </div>
                </div >
                `;
        } else if (sectionName.includes('Payment')) {
            const parts = sectionName.split('|');
            const planName = parts[1] || 'Premium';
            const price = parts[2] || '0';

            html = `
                <div style="max-width: 600px; margin: 0 auto; padding-top: 20px; animation: fadeIn 0.5s ease;">
                    
                    <!-- Order Overview Header -->
                    <div class="neumo-card" style="background: #2c3e50; color: white; padding: 15px 20px; border-radius: 10px 10px 0 0; display: flex; justify-content: space-between; align-items: center; margin-bottom: 0;">
                        <h3 style="margin: 0; font-size: 1.1rem; color: white;">ORDER OVERVIEW</h3>
                        <h3 style="margin: 0; font-size: 1.1rem; color: white;">₹${price} / ${planName}</h3>
                    </div>

                    <div class="neumo-card" style="padding: 30px; border-radius: 0 0 10px 10px; margin-bottom: 20px;">
                        <p style="text-align: center; color: var(--text-secondary); margin-bottom: 30px; font-weight: 500;">SELECT PAYMENT METHOD</p>
                        
                        <!-- 1. UPI -->
                        <div class="payment-method neumo-btn" onclick="togglePaymentMethod('upi')" style="display: flex; align-items: center; padding: 15px; margin-bottom: 15px; width: 100%; border-radius: 10px; justify-content: space-between; cursor: pointer; transition: all 0.3s;">
                            <div style="display: flex; align-items: center; gap: 15px;">
                                <div style="width: 40px; text-align: center;"><i class="fas fa-mobile-alt" style="font-size: 1.4rem; color: var(--accent-color);"></i></div>
                                <span style="font-weight: 600;">UPI / QR</span>
                            </div>
                            <i class="fas fa-chevron-down"></i>
                        </div>
                        <div id="payment-upi" style="display: none; padding: 15px 10px; margin-bottom: 20px; border-left: 2px solid var(--accent-color); padding-left: 20px;">
                            <div style="display: flex; gap: 20px; justify-content: center; margin-bottom: 20px;">
                                <div class="neumo-card hover-lift" style="padding: 15px; border-radius: 15px; cursor: pointer; width: 60px; height: 60px; display: flex; align-items: center; justify-content: center;" onclick="selectUpiApp(this)"><i class="fab fa-google-pay" style="font-size: 2.5rem;"></i></div>
                                <div class="neumo-card hover-lift" style="padding: 15px; border-radius: 15px; cursor: pointer; width: 60px; height: 60px; display: flex; align-items: center; justify-content: center;" onclick="selectUpiApp(this)"><i class="fas fa-rupee-sign" style="font-size: 1.5rem;"></i></div>
                                <div class="neumo-card hover-lift" style="padding: 15px; border-radius: 15px; cursor: pointer; width: 60px; height: 60px; display: flex; align-items: center; justify-content: center;" onclick="selectUpiApp(this)"><i class="fas fa-wallet" style="font-size: 1.5rem;"></i></div>
                            </div>
                            <label style="font-size: 0.8rem; color: var(--text-secondary); margin-bottom: 5px; display: block;">UPI ID</label>
                            <input type="text" class="neumo-input" placeholder="example@upi" style="width: 100%; margin-bottom: 15px;">
                            <button class="neumo-btn active" onclick="processPayment()" style="width: 100%; padding: 12px; font-weight: 600;">Pay ₹${price}</button>
                        </div>

                        <!-- 2. Card -->
                        <div class="payment-method neumo-btn" onclick="togglePaymentMethod('card')" style="display: flex; align-items: center; padding: 15px; margin-bottom: 15px; width: 100%; border-radius: 10px; justify-content: space-between; cursor: pointer; transition: all 0.3s;">
                             <div style="display: flex; align-items: center; gap: 15px;">
                                <div style="width: 40px; text-align: center;"><i class="far fa-credit-card" style="font-size: 1.2rem; color: var(--accent-color);"></i></div>
                                <span style="font-weight: 600;">Credit / Debit Card</span>
                            </div>
                            <i class="fas fa-chevron-down"></i>
                        </div>
                        <div id="payment-card" style="display: none; padding: 15px 10px; margin-bottom: 20px; border-left: 2px solid var(--accent-color); padding-left: 20px;">
                             <input type="text" class="neumo-input" placeholder="Card Number" style="width: 100%; margin-bottom: 15px;">
                             <div style="display: flex; gap: 15px; margin-bottom: 15px;">
                                <input type="text" class="neumo-input" placeholder="MM/YY" style="flex: 1;">
                                <input type="text" class="neumo-input" placeholder="CVV" style="flex: 1;">
                             </div>
                             <input type="text" class="neumo-input" placeholder="Card Holder Name" style="width: 100%; margin-bottom: 20px;">
                             <button class="neumo-btn active" onclick="processPayment()" style="width: 100%; padding: 12px; font-weight: 600;">Pay ₹${price}</button>
                        </div>

                        <!-- 3. Net Banking -->
                         <div class="payment-method neumo-btn" onclick="togglePaymentMethod('netbanking')" style="display: flex; align-items: center; padding: 15px; margin-bottom: 15px; width: 100%; border-radius: 10px; justify-content: space-between; cursor: pointer; transition: all 0.3s;">
                             <div style="display: flex; align-items: center; gap: 15px;">
                                <div style="width: 40px; text-align: center;"><i class="fas fa-university" style="font-size: 1.2rem; color: var(--accent-color);"></i></div>
                                <span style="font-weight: 600;">Net Banking</span>
                            </div>
                            <i class="fas fa-chevron-down"></i>
                        </div>
                         <div id="payment-netbanking" style="display: none; padding: 15px 10px; margin-bottom: 20px; border-left: 2px solid var(--accent-color); padding-left: 20px;">
                            <label style="font-size: 0.8rem; color: var(--text-secondary); margin-bottom: 5px; display: block;">Select Bank</label>
                            <select class="neumo-input" style="width: 100%; margin-bottom: 20px; padding: 10px;">
                                <option>Choose your bank...</option>
                                <option>HDFC Bank</option>
                                <option>SBI</option>
                                <option>ICICI Bank</option>
                                <option>Axis Bank</option>
                                <option>Kotak Mahindra Bank</option>
                            </select>
                            <button class="neumo-btn active" onclick="processPayment()" style="width: 100%; padding: 12px; font-weight: 600;">Pay ₹${price}</button>
                        </div>
                    </div>

                     <div style="text-align: center;">
                        <button class="neumo-btn" onclick="loadContent('Premium')" style="padding: 10px 30px; color: var(--text-secondary);">Cancel Transaction</button>
                    </div>

                </div>
            `;

            // Helper for Toggle
            if (!window.togglePaymentMethod) {
                window.togglePaymentMethod = function (method) {
                    const ids = ['upi', 'card', 'netbanking'];
                    ids.forEach(id => {
                        const content = document.getElementById('payment-' + id);
                        if (id === method) {
                            if (content.style.display === 'none') {
                                content.style.display = 'block';
                                content.style.animation = 'fadeIn 0.3s ease';
                            } else {
                                content.style.display = 'none';
                            }
                        } else {
                            if (content) content.style.display = 'none';
                        }
                    });
                };
            }

            if (!window.selectUpiApp) {
                window.selectUpiApp = function (el) {
                    document.querySelectorAll('#payment-upi .neumo-card').forEach(c => c.style.border = 'none');
                    el.style.border = '2px solid var(--accent-color)';
                }
            }
        } else if (sectionName.includes('Settings')) {
            html = `
                <div style="max-width: 600px; margin: 0 auto; padding-top: 20px;">
                    <h2 style="margin-bottom: 30px; text-align: center;">Settings</h2>
                    
                    <div class="neumo-card" style="padding: 30px; border-radius: 20px;">
                        

                        <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 25px;">
                            <div>
                                <h4 style="margin-bottom: 5px;">Dark Mode</h4>
                                <p style="font-size: 0.8rem; color: var(--text-secondary);">Switch between Light and Dark themes</p>
                            </div>
                            <button class="neumo-btn icon-btn" onclick="toggleTheme()" style="width: 50px; height: 30px; border-radius: 15px;">
                                <i class="fas fa-moon"></i>
                            </button>
                        </div>

                        <hr style="border: 0; border-top: 1px solid rgba(0,0,0,0.05); margin: 20px 0;">

                        <div style="text-align: center;">
                            <button class="neumo-btn" onclick="logout()" style="width: 100%; padding: 12px; color: #e74c3c;">
                                <i class="fas fa-sign-out-alt" style="margin-right: 10px;"></i> Logout from Account
                            </button>
                        </div>

                    </div>
                </div>
            `;
        } else if (sectionName.includes('ArtistProfile')) {
            const [_, artistName, artistImg] = sectionName.split('|');

            // Clean up name for display
            const displayName = artistName.replace(/%20/g, ' ');

            // Check follow status
            const isFollowing = window.followedArtists && window.followedArtists.includes(displayName);
            const followText = isFollowing ? 'Following' : 'Follow';
            const followClass = isFollowing ? 'neumo-btn active' : 'neumo-btn';

            html = `
                <div style="padding-top: 20px; animation: fadeIn 0.5s ease;">
                     <div style="display: flex; align-items: center; margin-bottom: 30px;">
                         <button class="neumo-btn" onclick="goBack()" style="margin-right: 20px; padding: 10px 20px;"><i class="fas fa-arrow-left"></i> Back</button>
                         <h2 style="margin: 0; font-size: 1.5rem;">${displayName}</h2>
                     </div>

                     <div class="neumo-card" style="padding: 30px; border-radius: 20px; display: flex; flex-direction: column; align-items: center; text-align: center; margin-bottom: 30px;">
                        <div class="circle" style="width: 150px; height: 150px; border-radius: 50%; overflow: hidden; margin-bottom: 20px; border: 5px solid var(--bg-color); box-shadow: var(--neumo-out);">
                            <img src="${artistImg}" style="width: 100%; height: 100%; object-fit: cover;" alt="${displayName}">
                        </div>
                        <h1 style="margin-bottom: 5px;">${displayName}</h1>
                        <p style="color: var(--text-secondary);">Top Hits & Best Tracks</p>
                        <div style="margin-top: 20px;">
                             <button class="${followClass}" onclick="toggleFollow(this, '${displayName}')" style="padding: 10px 30px; border-radius: 30px; width: 150px;">${followText}</button>
                        </div>
                     </div>

                     <h3 style="margin-bottom: 20px;">Popular Songs</h3>
                     <div id="artist-songs-list" class="songs-list">
                        <div style="text-align:center; padding: 20px;">Loading top songs...</div>
                     </div>
                </div>
            `;

            // Trigger fetch
            setTimeout(() => fetchArtistSongs(displayName), 100);
        } else if (sectionName.includes('Profile')) {
            const user = JSON.parse(localStorage.getItem('beatbox_user')) || { name: 'Guest', email: 'Not Logged In', avatar: '' };
            const avatarUrl = user.avatar || 'https://ui-avatars.com/api/?name=' + user.name;

            html = `
                <div style="max-width: 800px; margin: 0 auto; padding-top: 20px; animation: fadeIn 0.5s ease;">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 30px;">
                         <button class="neumo-btn" onclick="goBack()" style="padding: 10px 20px;"><i class="fas fa-arrow-left"></i> Back</button>
                         <h2 style="margin: 0; color: var(--accent-color);">Account Details</h2>
                         <button class="neumo-btn icon-btn" onclick="logout()" style="color: #e74c3c;"><i class="fas fa-sign-out-alt"></i></button>
                    </div>

                    <div style="display: grid; grid-template-columns: 1fr 2fr; gap: 40px; align-items: start;">
                        
                        <!-- Left Column: Avatar & Quick Stats -->
                        <div class="neumo-card" style="padding: 30px; border-radius: 20px; text-align: center; display: flex; flex-direction: column; align-items: center;">
                            <div class="profile-avatar-container" style="position: relative; margin-bottom: 20px;">
                                 <div class="circle" style="width: 150px; height: 150px; border-radius: 50%; background: url('${avatarUrl}') center/cover; border: 5px solid var(--bg-color); box-shadow: var(--neumo-out);"></div>
                                 <div style="position: absolute; bottom: 5px; right: 5px; background: var(--accent-color); color: white; width: 40px; height: 40px; border-radius: 50%; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 10px rgba(0,0,0,0.2); cursor: pointer;" onclick="document.getElementById('edit-avatar').focus()">
                                    <i class="fas fa-camera"></i>
                                 </div>
                            </div>
                            <h2 style="margin-bottom: 5px;">${user.name}</h2>
                            <p style="color: var(--text-secondary); margin-bottom: 20px; font-size: 0.9rem;">${user.email}</p>
                            
                            <div class="neumo-btn active" style="padding: 5px 15px; border-radius: 20px; font-size: 0.8rem; margin-bottom: 20px; cursor: default;">Free Plan</div>
                        </div>

                        <!-- Right Column: Edit Details -->
                        <div class="neumo-card" style="padding: 40px; border-radius: 20px;">
                            <h3 style="margin-bottom: 25px; border-bottom: 1px solid rgba(0,0,0,0.05); padding-bottom: 10px;">Edit Profile</h3>
                            
                            <div style="margin-bottom: 20px;">
                                <label style="font-size: 0.9rem; color: var(--text-secondary); margin-bottom: 8px; display: block;">Display Name</label>
                                <div class="neumo-input-wrapper" style="display: flex; align-items: center; gap: 10px;">
                                    <i class="fas fa-user" style="color: var(--text-secondary);"></i>
                                    <input type="text" id="edit-name" class="neumo-input" value="${user.name}" style="flex: 1; padding-left: 10px; box-shadow: none; background: transparent;">
                                </div>
                                <div class="neumo-card" style="height: 2px; width: 100%; margin-top: 5px;"></div> 
                            </div>

                            <div style="margin-bottom: 20px;">
                                <label style="font-size: 0.9rem; color: var(--text-secondary); margin-bottom: 8px; display: block;">Profile Image URL</label>
                                <div class="neumo-input-wrapper" style="display: flex; align-items: center; gap: 10px;">
                                    <i class="fas fa-image" style="color: var(--text-secondary);"></i>
                                    <input type="text" id="edit-avatar" class="neumo-input" value="${user.avatar || ''}" placeholder="https://..." style="flex: 1; padding-left: 10px; box-shadow: none; background: transparent;">
                                </div>
                                <div class="neumo-card" style="height: 2px; width: 100%; margin-top: 5px;"></div>
                            </div>

                            <div style="margin-bottom: 30px;">
                                <label style="font-size: 0.9rem; color: var(--text-secondary); margin-bottom: 8px; display: block;">Email Address</label>
                                <div class="neumo-input-wrapper" style="display: flex; align-items: center; gap: 10px; opacity: 0.6;">
                                    <i class="fas fa-envelope" style="color: var(--text-secondary);"></i>
                                    <input type="text" class="neumo-input" value="${user.email}" disabled style="flex: 1; padding-left: 10px; box-shadow: none; background: transparent; cursor: not-allowed;">
                                </div>
                            </div>

                            <div style="display: flex; gap: 20px;">
                                <button class="neumo-btn active" onclick="saveProfile()" style="flex: 1; padding: 12px; color: var(--accent-color); font-weight: 600;">
                                    <i class="fas fa-save" style="margin-right: 10px;"></i> Save Changes
                                </button>
                                <button class="neumo-btn" onclick="loadContent('Home')" style="flex: 1; padding: 12px;">Cancel</button>
                            </div>
                        </div>

                    </div>
                </div >
                `;
        } else {
            html = `< div style = "padding: 50px; text-align: center;" > <h2>${sectionName} feature coming soon!</h2></div > `;
        }

        contentArea.innerHTML = html;
    }


    // Fetch Artist Songs
    async function fetchArtistSongs(artistName) {
        const container = document.getElementById('artist-songs-list');
        if (!container) return;

        try {
            // Use same API as Search (More reliable)
            const res = await fetch(`https://jiosaavn-api-v3.vercel.app/search?query=${encodeURIComponent(artistName)} song&limit=20`);
            const data = await res.json();
            const results = data.results || [];

            if (results.length > 0) {
                // Clear loading
                container.innerHTML = '';

                results.forEach((result, i) => {
                    // Check if song exists in our main list to get index, else add it
                    // Jiosaavn V3 returns 'name' as title sometimes? No, 'title'. 
                    // Let's check search function: it uses track.title.
                    // Wait, V3 search returns { id, title, image, album, description, ... }

                    const title = result.title || result.name;
                    let existingIndex = songs.findIndex(s => s.title === title);

                    // Prepare High Res Image
                    let img = result.image || 'https://picsum.photos/500/500';
                    if (img.includes('150x150')) img = img.replace('150x150', '500x500');
                    if (img.includes('50x50')) img = img.replace('50x50', '500x500');

                    if (existingIndex === -1) {
                        // Add to main list
                        songs.push({
                            title: title,
                            artist: result.description || result.more_info?.singers || artistName,
                            language: result.language || 'Unknown',
                            url: '', // Will be fetched on play
                            cover: img,
                            id: result.id
                        });
                        existingIndex = songs.length - 1;
                    }

                    // Use optimized image for list view (150x150)
                    const song = songs[existingIndex];
                    const optCover = song.cover.includes('500x500') ? song.cover.replace('500x500', '150x150') : song.cover;

                    const songBtn = `
                        <div class="song-item neumo-card" style="display: flex; align-items: center; padding: 10px; margin-bottom: 15px; border-radius: 12px; transition: transform 0.2s;">
                            <img src="${optCover}" loading="lazy" style="width: 50px; height: 50px; border-radius: 8px; object-fit: cover; margin-right: 15px; cursor: pointer;" onclick="playSong(${existingIndex})">
                            <div style="flex: 1; cursor: pointer;" onclick="playSong(${existingIndex})">
                                <h4 style="margin: 0; font-size: 1rem;">${songs[existingIndex].title}</h4>
                                <p style="margin: 0; font-size: 0.8rem; color: var(--text-secondary);">${songs[existingIndex].artist}</p>
                            </div>
                            
                            <div style="display: flex; gap: 10px;">
                                <button class="neumo-btn icon-btn" onclick="toggleLike(event, ${existingIndex})" style="width: 35px; height: 35px; color: ${likedSongs.some(l => l.title === songs[existingIndex].title) ? 'var(--accent-color)' : 'var(--text-main)'};">
                                    <i class="${likedSongs.some(l => l.title === songs[existingIndex].title) ? 'fas' : 'far'} fa-heart"></i>
                                </button>
                                <button class="neumo-btn icon-btn" onclick="downloadSong(${existingIndex})" style="width: 35px; height: 35px;">
                                    <i class="fas fa-download"></i>
                                </button>
                            </div>
                        </div>
                    `;
                    container.innerHTML += songBtn;
                });

            } else {
                container.innerHTML = '<p style="text-align:center;">No songs found.</p>';
            }
        } catch (e) {
            console.error(e);
            container.innerHTML = '<p style="text-align:center; color:red;">Connection error. Please try again.</p>';
        }
    }

    // Toggle Like Helper
    window.toggleLike = function (event, index) {
        event.stopPropagation(); // Prevent playing song
        const song = songs[index];
        const btn = event.currentTarget;
        const icon = btn.querySelector('i');

        const likeIndex = likedSongs.findIndex(s => s.title === song.title);

        if (likeIndex === -1) {
            // Like
            likedSongs.push(song);
            icon.classList.remove('far');
            icon.classList.add('fas');
            btn.style.color = 'var(--accent-color)';
            showToast("Added to Liked Songs");
        } else {
            // Unlike
            likedSongs.splice(likeIndex, 1);
            icon.classList.remove('fas');
            icon.classList.add('far');
            btn.style.color = 'var(--text-main)';
            showToast("Removed from Liked Songs");
        }

        saveLikedSongs();
    }


    // Helper Functions
    window.loadArtistProfile = function (name) {
        const imgUrl = artistImages[name] || 'https://ui-avatars.com/api/?name=' + name;
        loadContent(`ArtistProfile | ${name}| ${imgUrl} `);
    }

    function createArtistCard(name) {
        const imgUrl = artistImages[name] || `https://ui-avatars.com/api/?name=${name}&background=random`;
        return `
            <div class="neumo-card" onclick="loadArtistProfile('${name.replace(/'/g, "\\'")}')" style="padding: 20px; border-radius: 15px; display: flex; flex-direction: column; align-items: center; cursor: pointer; transition: transform 0.2s;">
                <div class="circle" style="width: 80px; height: 80px; border-radius: 50%; overflow: hidden; margin-bottom: 15px; border: 3px solid var(--bg-color); box-shadow: var(--neumo-out);">
                    <img src="${imgUrl}" loading="lazy" style="width: 100%; height: 100%; object-fit: cover;" alt="${name}">
                </div>
                <span style="font-weight: 600; text-align: center;">${name}</span>
            </div>
            `;
    }

    function createSongCard(index) {
        const song = songs[index] || songs[0];
        // Reverting optimization to ensure visibility

        return `
            <div class="neumo-card" onclick="playSong(${index})" style="min-width: 140px; width: 140px; padding: 15px; border-radius: 15px; cursor: pointer; transition: transform 0.2s;">
                <div style="width: 100%; height: 110px; border-radius: 10px; overflow: hidden; margin-bottom: 10px;">
                    <img src="${song.cover}" loading="lazy" style="width: 100%; height: 100%; object-fit: cover;" alt="${song.title}">
                </div>
                <h4 style="font-size: 0.9rem; margin-bottom: 5px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${song.title}</h4>
                <p style="font-size: 0.75rem; color: var(--text-secondary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${song.artist}</p>
            </div>
        `;
    }

    function createSongRow(index) {
        const song = songs[index] || songs[0]; // Fallback

        return `
            <div class="neumo-card" onclick="playSong(${index})" style="display: flex; align-items: center; padding: 10px; border-radius: 15px; cursor: pointer;">
                <img src="${song.cover}" loading="lazy" style="width: 50px; height: 50px; border-radius: 10px; margin-right: 15px; object-fit: cover;" alt="${song.title}">
                <div style="flex: 1;">
                    <h4 style="font-size: 1rem; margin-bottom: 3px;">${song.title}</h4>
                    <p style="font-size: 0.8rem; color: var(--text-secondary);">${song.artist}</p>
                </div>
                <button class="neumo-btn icon-btn" style="width: 35px; height: 35px;"><i class="fas fa-play" style="font-size: 0.8rem;"></i></button>
            </div>
        `;
    }

    // --- Audio Logic ---

    // Helper to fetch url if needed (Sumit API - World Music)
    async function getFreshSongUrl(song) {
        // Direct playback check
        if (song.url && song.url.startsWith('http') && !song.url.includes('apple.com')) return song.url;
        if (song.url && song.url.includes('apple.com')) song.url = '';

        let saavnId = song.id;

        // Fallback Search for Legacy Songs
        if (!saavnId) {
            try {
                console.log("Searching ID for:", song.title);
                // Clean query
                const cleanTitle = song.title.replace(/\(.*\)/g, "").trim();
                const query = `${cleanTitle} ${song.artist}`.trim();

                const searchRes = await fetch(`https://saavn.sumit.co/api/search/songs?query=${encodeURIComponent(query)}&limit=1`);
                const searchData = await searchRes.json();
                if (searchData.success && searchData.data.results && searchData.data.results.length > 0) {
                    saavnId = searchData.data.results[0].id;
                    song.id = saavnId;
                    console.log("Found ID:", saavnId);

                    // Update cover if missing or low res
                    if (searchData.data.results[0].image) {
                        const imgs = searchData.data.results[0].image;
                        song.cover = imgs[imgs.length - 1].url;
                    }
                } else {
                    console.warn("No results found for:", query);
                }
            } catch (e) { console.error("Legacy Search Error:", e); }
        }

        // Fetch Audio if we have ID
        if (saavnId) {
            try {
                console.log("Fetching Audio for ID:", saavnId);
                const res = await fetch(`https://saavn.sumit.co/api/songs/${saavnId}`);
                const data = await res.json();

                if (data.success && data.data && data.data.length > 0) {
                    const songData = data.data[0];
                    // Find 320kbps or highest available
                    const qualityMap = songData.downloadUrl;

                    if (qualityMap && qualityMap.length > 0) {
                        let targetUrl = '';
                        // Try to find specific qualities
                        const q320 = qualityMap.find(q => q.quality === '320kbps');
                        const q160 = qualityMap.find(q => q.quality === '160kbps');
                        const q96 = qualityMap.find(q => q.quality === '96kbps');

                        if (q320) targetUrl = q320.url;
                        else if (q160) targetUrl = q160.url;
                        else if (q96) targetUrl = q96.url;
                        else targetUrl = qualityMap[qualityMap.length - 1].url; // Fallback to last

                        if (targetUrl) {
                            console.log("Playing Direct:", targetUrl);
                            return targetUrl;
                        }
                    }
                }
            } catch (e) { console.error("Audio Fetch Error:", e); }
        }

        return '';
    }

    window.processPayment = function () {
        const btn = document.querySelector('.neumo-btn.active[onclick="processPayment()"]');
        if (btn) btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';

        setTimeout(() => {
            showToast("Payment Successful!");

            // Upgrade User
            let user = JSON.parse(localStorage.getItem('beatbox_user')) || {};
            user.premium = true;
            localStorage.setItem('beatbox_user', JSON.stringify(user));

            loadContent('Home');
        }, 2000);
    }

    window.downloadSong = async function (index) {
        const song = songs[index];
        showToast(`Preparing download for ${song.title}...`);

        const url = await getFreshSongUrl(song);
        if (url) {
            // Save to Cloud Library (Simulation)
            if (!downloadedSongs.some(s => s.title === song.title)) {
                downloadedSongs.push(song);
                saveDownloadedSongs();
            }

            try {
                // Try grabbing blob for proper filename download if CORS allows
                const response = await fetch(url);
                if (response.ok) {
                    const blob = await response.blob();
                    const blobUrl = window.URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = blobUrl;
                    a.download = `${song.title}.mp3`;
                    document.body.appendChild(a);
                    a.click();
                    document.body.removeChild(a);
                    window.URL.revokeObjectURL(blobUrl);
                    showToast("Download started!");
                    return;
                }
            } catch (e) {
                console.log("Direct blob download failed, trying direct link");
            }

            // Fallback to direct link
            const a = document.createElement('a');
            a.href = url;
            a.download = `${song.title}.mp3`;
            a.target = '_blank'; // Ensuring new tab for fallback
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            showToast("Opening download link...");
        } else {
            showToast("Download failed. URL not found.");
        }
    }

    window.playSong = async function (index) {
        currentSongIndex = index;
        const song = songs[index];

        // UI Update immediately
        playerTitle.innerText = song.title;
        playerArtist.innerText = song.artist;
        playerArt.style.background = `url('${song.cover}') center/cover`;

        // Update Heart Icon
        if (typeof updateHeartIcon === 'function') {
            updateHeartIcon();
        }

        // Show loading state on button
        playIcon.className = 'fas fa-spinner fa-spin';

        // Get valid URL
        const validUrl = await getFreshSongUrl(song);

        if (validUrl) {
            song.url = validUrl; // Update in memory
        }

        // Update again in case cover changed
        playerArt.style.background = `url('${song.cover}') center/cover`;

        if (audioPlayer.src !== song.url) {
            audioPlayer.src = song.url;
        }

        // Set Duration immediately if available
        if (song.duration) {
            const totalMin = Math.floor(song.duration / 60);
            let totalSec = Math.floor(song.duration % 60);
            if (totalSec < 10) { totalSec = `0${totalSec}`; }
            totalTimeElem.innerText = `${totalMin}:${totalSec}`;
        }

        try {
            await audioPlayer.play();
            isPlaying = true;
        } catch (e) {
            console.error("Play failed", e);
            showToast("Playback failed. Try another song.");
            isPlaying = false;
        }
        updatePlayButton();
    };

    function loadSong(index) {
        // Kept for compatibility, but playSong handles the heavy lifting now
        const song = songs[index];
        playerTitle.innerText = song.title;
        playerArtist.innerText = song.artist;
        playerArt.style.background = `url('${song.cover}') center/cover`;
    }

    function updatePlayButton() {
        playIcon.classList.remove('fa-spinner', 'fa-spin'); // Remove loader
        if (isPlaying) {
            playBtn.classList.add('active');
            playIcon.classList.remove('fa-play');
            playIcon.classList.add('fa-pause');
        } else {
            playBtn.classList.remove('active');
            playIcon.classList.remove('fa-pause');
            playIcon.classList.add('fa-play');
        }
    }

    // Volume Control
    const volumeSlider = document.getElementById('volume-slider');
    const volumeIcon = document.getElementById('volume-icon');

    if (volumeSlider && volumeIcon) {
        // Init volume
        audioPlayer.volume = volumeSlider.value;

        volumeSlider.addEventListener('input', (e) => {
            const val = e.target.value;
            audioPlayer.volume = val;
            updateVolumeIcon(val);
        });

        volumeIcon.addEventListener('click', () => {
            if (audioPlayer.volume > 0) {
                audioPlayer.volume = 0;
                volumeSlider.value = 0;
                updateVolumeIcon(0);
            } else {
                audioPlayer.volume = 1;
                volumeSlider.value = 1;
                updateVolumeIcon(1);
            }
        });

        function updateVolumeIcon(val) {
            volumeIcon.className = ''; // clear
            if (val == 0) {
                volumeIcon.className = 'fas fa-volume-mute';
            } else if (val < 0.5) {
                volumeIcon.className = 'fas fa-volume-down';
            } else {
                volumeIcon.className = 'fas fa-volume-up';
            }
        }
    }

    // Play/Pause Main Button
    playBtn.addEventListener('click', () => {
        if (isPlaying) {
            audioPlayer.pause();
            isPlaying = false;
            updatePlayButton();
        } else {
            // Check if we have a source, if not reload current song
            if (!audioPlayer.src || audioPlayer.src === '') {
                playSong(currentSongIndex);
            } else {
                audioPlayer.play();
                isPlaying = true;
                updatePlayButton();
            }
        }
    });

    // Update Progress Bar
    audioPlayer.addEventListener('timeupdate', (e) => {
        const { duration, currentTime } = e.srcElement;
        if (duration) {
            const progressPercent = (currentTime / duration) * 100;
            progressBar.value = progressPercent;
        }

        // Update Time Text
        const currentMin = Math.floor(currentTime / 60);
        let currentSec = Math.floor(currentTime % 60);
        if (currentSec < 10) { currentSec = `0${currentSec}`; }
        currTimeElem.innerText = `${currentMin}:${currentSec}`;

        if (duration) {
            const totalMin = Math.floor(duration / 60);
            let totalSec = Math.floor(duration % 60);
            if (totalSec < 10) { totalSec = `0${totalSec}`; }
            totalTimeElem.innerText = `${totalMin}:${totalSec}`;
        }
    });

    // Seek Functionality
    progressBar.addEventListener('input', () => {
        const duration = audioPlayer.duration;
        if (duration) {
            audioPlayer.currentTime = (progressBar.value / 100) * duration;
        }
    });

    // Handle Audio Errors
    audioPlayer.addEventListener('error', (e) => {
        console.error("Audio Playback Error", e);
        // Try one retry if not already retried
        if (!audioPlayer.retried) {
            console.log("Retrying song...");
            audioPlayer.retried = true;
            setTimeout(() => playSong(currentSongIndex), 1000);
        } else {
            showToast("Error playing song. Moving to next...");
            setTimeout(() => {
                currentSongIndex = (currentSongIndex + 1) % songs.length;
                playSong(currentSongIndex);
            }, 2000);
        }
        isPlaying = false;
        updatePlayButton();
    });

    // Next/Prev Buttons
    const nextBtn = document.querySelector('.fa-step-forward').closest('.neumo-btn');
    const prevBtn = document.querySelector('.fa-step-backward').closest('.neumo-btn');

    nextBtn.addEventListener('click', () => {
        currentSongIndex = (currentSongIndex + 1) % songs.length;
        playSong(currentSongIndex);
    });

    prevBtn.addEventListener('click', () => {
        currentSongIndex = (currentSongIndex - 1 + songs.length) % songs.length;
        playSong(currentSongIndex);
    });

    // Search Logic (iTunes API & History)
    const suggestionsBox = document.querySelector('.search-suggestions') || document.createElement('ul');
    if (!document.querySelector('.search-suggestions')) {
        suggestionsBox.className = 'search-suggestions';
        document.querySelector('.search-bar').appendChild(suggestionsBox);
    }

    // History State
    let searchHistory = JSON.parse(localStorage.getItem('beatbox_search_history')) || [];

    function saveToHistory(songObj) {
        // Remove duplicate if exists (move to top)
        searchHistory = searchHistory.filter(s => s.title !== songObj.title);
        searchHistory.unshift(songObj);
        if (searchHistory.length > 10) searchHistory.pop(); // Limit to 10
        localStorage.setItem('beatbox_search_history', JSON.stringify(searchHistory));
    }

    function showSearchHistory() {
        if (searchHistory.length > 0) {
            suggestionsBox.innerHTML = '<li style="padding:10px 20px; color:var(--text-secondary); font-size:0.8rem; font-weight:bold; display:flex; justify-content:space-between; align-items:center;">RECENT SEARCHES <span style="cursor:pointer; color:#ff4757; font-size:0.7rem; letter-spacing:0.5px; border:1px solid #ff4757; padding:2px 8px; border-radius:10px;" onclick="clearSearchHistory(event)">CLEAR</span></li>';

            const historyHtml = searchHistory.map((s) => `
                <li class="search-item" data-title="${s.title.replace(/"/g, '&quot;')}" data-artist="${s.artist.replace(/"/g, '&quot;')}" data-id="${s.id || ''}" data-cover="${s.cover}">
                    <i class="fas fa-history" style="color:var(--text-secondary); margin-right:15px; width:30px; text-align:center;"></i>
                    <div style="display:inline-block; vertical-align:middle;">
                        <div style="font-size:0.9rem;">${s.title}</div>
                        <div style="font-size:0.75rem; color:var(--text-secondary);">${s.artist}</div>
                    </div>
                </li>
            `).join('');

            suggestionsBox.insertAdjacentHTML('beforeend', historyHtml);
            addSearchItemListeners();
            suggestionsBox.classList.add('show');
        } else {
            // Fallback to Trending if no history
            fetchTrending();
        }
    }

    window.clearSearchHistory = function (e) {
        if (e) e.stopPropagation();
        searchHistory = [];
        localStorage.removeItem('beatbox_search_history');
        fetchTrending(); // Switch to trending
    }

    function fetchTrending() {
        const defaultQuery = 'Tamil Hits';
        suggestionsBox.innerHTML = '<li style="padding:10px; color:var(--text-secondary);">Loading Trending...</li>';
        suggestionsBox.classList.add('show');

        fetch(`https://itunes.apple.com/search?term=${encodeURIComponent(defaultQuery)}&media=music&entity=song&limit=5`)
            .then(res => res.json())
            .then(data => {
                const results = data.results || [];
                if (results.length > 0) {
                    suggestionsBox.innerHTML = '<li style="padding:10px 20px; color:var(--text-secondary); font-size:0.8rem; font-weight:bold;">TRENDING NOW</li>';
                    const trendingHtml = results.map((s) => `
                        <li class="search-item" data-title="${s.trackName.replace(/"/g, '&quot;')}" data-artist="${s.artistName.replace(/"/g, '&quot;')}" data-preview="${s.previewUrl}" data-cover="${s.artworkUrl100}">
                            <img src="${s.artworkUrl100}" style="width:30px; height:30px; border-radius:4px; margin-right:10px;">
                            <div style="display:inline-block; vertical-align:middle;">
                                <div style="font-size:0.9rem;">${s.trackName}</div>
                                <div style="font-size:0.75rem; color:var(--text-secondary);">${s.artistName}</div>
                            </div>
                        </li>
                    `).join('');
                    suggestionsBox.insertAdjacentHTML('beforeend', trendingHtml);
                    addSearchItemListeners();
                }
            })
            .catch(e => {
                console.error("Trending Error", e);
                suggestionsBox.classList.remove('show');
            });
    }

    function addSearchItemListeners() {
        suggestionsBox.querySelectorAll('.search-item').forEach(item => {
            item.addEventListener('click', () => {
                const { title, artist, id, cover } = item.dataset;
                saveToHistory({ title, artist, id, cover }); // Save to history on click
                playSearchResult(title, artist, id, cover);
            });
        });
    }

    let searchTimeout;
    searchInput.addEventListener('input', (e) => {
        clearTimeout(searchTimeout);
        const val = e.target.value.toLowerCase();

        if (val.length === 0) {
            showSearchHistory();
            return;
        }

        if (val.length < 2) {
            suggestionsBox.classList.remove('show');
            return;
        }

        searchTimeout = setTimeout(async () => {
            try {
                // Show loading state
                suggestionsBox.innerHTML = '<li style="padding:10px; color:var(--text-secondary);">Searching JioSaavn...</li>';
                suggestionsBox.classList.add('show');

                console.log("Searching JioSaavn for:", val);

                // Use JioSaavn API for Metadata (Better covers/info)
                const res = await fetch(`https://jiosaavn-api-v3.vercel.app/search?query=${encodeURIComponent(val)}`);

                if (!res.ok) throw new Error("API Error");

                const data = await res.json();
                const results = data.results || [];

                if (results.length > 0) {
                    const matches = results.slice(0, 5).map((track) => {
                        // High quality cover
                        const cover = track.image ? track.image.replace('150x150', '500x500') : 'https://picsum.photos/60/60';

                        return {
                            title: track.title,
                            artist: track.description || track.more_info?.singers || 'Unknown',
                            id: track.id, // Saavn ID
                            cover: cover
                        };
                    });

                    suggestionsBox.innerHTML = matches.map((s) => `
                        <li class="search-item" data-title="${s.title.replace(/"/g, '&quot;')}" data-artist="${s.artist.replace(/"/g, '&quot;')}" data-cover="${s.cover}">
                            <img src="${s.cover}" style="width:40px; height:40px; border-radius:4px; margin-right:10px; object-fit: cover;">
                            <div style="display:inline-block; vertical-align:middle;">
                                <div style="font-size:0.9rem; max-width:220px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${s.title}</div>
                                <div style="font-size:0.75rem; color:var(--text-secondary);">${s.artist}</div>
                            </div>
                        </li>
                    `).join('');
                    suggestionsBox.classList.add('show');

                    addSearchItemListeners();

                } else {
                    suggestionsBox.innerHTML = '<li style="padding:10px; color:var(--text-secondary);">No results found.</li>';
                    suggestionsBox.classList.add('show');
                }
            } catch (e) {
                console.error("Search Error:", e);
                suggestionsBox.innerHTML = '<li style="padding:10px; color:var(--accent-color);">Service Error. Try again.</li>';
                suggestionsBox.classList.add('show');
            }
        }, 400);
    });

    // Helper to play from search
    window.playSearchResult = async function (title, artist, id, cover) {
        let duration = 0; // Default

        if (id) {
            try {
                showToast(`Fetching details for ${title}...`);
                // Fetch Saavn details to get accurate duration
                const res = await fetch(`https://jiosaavn-api-v3.vercel.app/song?id=${id}`);
                const data = await res.json();

                // Parse duration (e.g. "4:08" or integer)
                if (data.duration) {
                    if (typeof data.duration === 'string' && data.duration.includes(':')) {
                        const parts = data.duration.split(':');
                        duration = parseInt(parts[0]) * 60 + parseInt(parts[1]);
                    } else {
                        duration = parseInt(data.duration);
                    }
                }
            } catch (e) {
                console.error("Meta fetch error", e);
            }
        }

        // Add to top of songs list (with duration and ID) and play
        songs.unshift({ title, artist, url: '', cover, duration, id });
        playSong(0);
        suggestionsBox.classList.remove('show');
        searchInput.value = '';
    };

    document.addEventListener('click', (e) => {
        if (!document.querySelector('.search-bar').contains(e.target)) {
            suggestionsBox.classList.remove('show');
        }
    });

    // Suggest songs on click (Focus)
    searchInput.addEventListener('focus', () => {
        if (searchInput.value.trim() === '') {
            showSearchHistory();
        }
    });

    // Toast
    window.showToast = function (message) {
        const toast = document.createElement('div');
        toast.className = 'toast';
        toast.innerHTML = `<i class="fas fa-info-circle" style="color: var(--accent-color);"></i> <span>${message}</span>`;
        document.body.appendChild(toast);
        toast.offsetHeight;
        toast.classList.add('show');
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    };

    // --- Liked Songs Logic ---

    const likeBtn = document.getElementById('like-btn');
    const likedSongsBtn = document.getElementById('liked-songs-btn');

    function isLiked(song) {
        // Match by Title + Artist to avoid duplicates
        return likedSongs.some(s => s.title === song.title && s.artist === song.artist);
    }

    function toggleLike() {
        const currentSong = songs[currentSongIndex];
        if (!currentSong) return;

        if (isLiked(currentSong)) {
            // Remove
            likedSongs = likedSongs.filter(s => !(s.title === currentSong.title && s.artist === currentSong.artist));
            showToast("Removed from Liked Songs");
        } else {
            // Add
            likedSongs.push(currentSong);
            showToast("Added to Liked Songs");
        }
        saveLikedSongs();
        updateHeartIcon();
    }

    // Expose for updates
    window.updateHeartIcon = function () {
        const currentSong = songs[currentSongIndex];
        const icon = likeBtn ? likeBtn.querySelector('i') : null;

        if (icon && currentSong) {
            if (isLiked(currentSong)) {
                icon.classList.remove('far'); // Outline
                icon.classList.add('fas');    // Solid
                icon.style.color = 'var(--accent-color)';
            } else {
                icon.classList.remove('fas');
                icon.classList.add('far');
                icon.style.color = '';
            }
        }
    }

    // Attach Toggle Listener
    if (likeBtn) {
        likeBtn.addEventListener('click', toggleLike);
    }

    // Render Liked Songs Page
    function showLikedSongsPage() {
        const contentArea = document.getElementById('content-area');
        contentArea.innerHTML = `
            <div class="hero neumo-card" style="width: 100%; height: 200px; border-radius: 20px; display: flex; flex-direction: column; align-items: center; justify-content: center; margin-bottom: 30px;">
                <h1 style="color:var(--accent-color); font-size:3rem;"><i class="fas fa-heart"></i></h1>
                <h1>Liked Songs</h1>
                <p style="color:var(--text-secondary);">${likedSongs.length} songs</p>
            </div>
            
            <div class="songs-list">
                ${likedSongs.map((song, index) => {
            return `
                    <div class="song-item neumo-card" onclick="playLikedSong(${index})" style="display: flex; align-items: center; padding: 10px; margin-bottom: 15px; border-radius: 12px; cursor: pointer;">
                        <img src="${song.cover}" loading="lazy" style="width: 50px; height: 50px; border-radius: 8px; object-fit: cover; margin-right: 15px;">
                        <div style="flex: 1;">
                            <h4 style="margin: 0; font-size: 1rem;">${song.title}</h4>
                            <p style="margin: 0; font-size: 0.8rem; color: var(--text-secondary);">${song.artist}</p>
                        </div>
                        <button class="neumo-btn icon-btn" style="width: 35px; height: 35px;"><i class="fas fa-play" style="font-size: 0.8rem;"></i></button>
                    </div>
                `;
        }).join('')}
                ${likedSongs.length === 0 ? '<p style="text-align:center; color:var(--text-secondary);">No liked songs yet.</p>' : ''}
            </div>
        `;
    }

    // Helper to play from Liked List
    window.playLikedSong = function (index) {
        const songToPlay = likedSongs[index];
        songs.unshift(songToPlay);
        playSong(0);
    };

    // Attach Sidebar Listener
    if (likedSongsBtn) {
        likedSongsBtn.addEventListener('click', (e) => {
            // Remove active class from others
            document.querySelectorAll('aside nav .neumo-btn').forEach(b => b.classList.remove('active'));
            likedSongsBtn.classList.add('active');

            showLikedSongsPage();
        });
    }

});


