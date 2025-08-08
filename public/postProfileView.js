console.log('inside postProfileView.js');

let singeUserData = null;
let singleUserPostData = null;


function showMessage(text, type = 'success') {
    const container = document.getElementById('message-container');

    const message = document.createElement('div');
    message.className = `message ${type}`;
    message.innerText = text;

    container.appendChild(message);

    setTimeout(() => {
        container.removeChild(message);
    }, 3000);
}


document.addEventListener('DOMContentLoaded', async () => {
    console.log('inside DOMContentLoaded');

    const postString = localStorage.getItem("post");
    const post = JSON.parse(postString);

    if (!post) {
        showMessage("No post found.", 'failure');
        return;
    }
    console.log('post = ', post);
    let userId = post.userId._id;
    console.log('userId = ', userId);

    console.log('inside DOMContentLoaded');
    const token = localStorage.getItem("token"); // or use cookies/session if needed
    console.log('token = ' + token);

    if (!token || !userId) {
        showMessage("No token found.", 'failure');
        setTimeout(() => {
            window.location.href = "./login.html"
        }, 2500);
        return;
    }
    try {

        const response = await axios.get(`http://localhost:5000/user/${userId}`, {
            headers: {
                Authorization: `${token}`
            }
        });
        const singleUserData = response.data.singleUserData;
        console.log('singel User Data received:', singleUserData);
        renderUserData(singleUserData);

        let singleUserId = singleUserData._id;
        console.log('singleUserId = ' + singleUserId);
        if (!singleUserId) {
            showMessage("No singleUserId found.", 'failure');
            return;
        }
        //fetch post data
        const response1 = await axios.get(`http://localhost:5000/post/${singleUserId}`, {
            headers: {
                Authorization: `${token}`
            }
        });
        let singeUserPostData = response1.data.singlePostData;
        console.log('singeUserPostData Posts received:', singeUserPostData);
        renderPosts(singeUserPostData);

    } catch (err) {
        console.error("Error fetching user data:", err);
        showMessage("Failed to fetch profile data.", 'failure');
    }

})

function renderPosts(posts) {
    const postGrid = document.querySelector('.post-grid');
    postGrid.innerHTML = ''; 

    if (!posts || posts.length === 0) {
        postGrid.innerHTML = '<div class="no-posts">No posts available</div>';
        return;
    }

    posts.forEach(post => {
        const postElement = document.createElement('div');
        postElement.className = 'post-item';
        
        // Create image container
        const imgContainer = document.createElement('div');
        imgContainer.className = 'post-image-container';
        
        const img = document.createElement('img');
        img.className = 'post-image';
        img.src = post.image || 'https://via.placeholder.com/600';
        img.alt = post.comment || 'Post image';
        img.loading = 'lazy';
        
        // Create post overlay with stats
        const overlay = document.createElement('div');
        overlay.className = 'post-overlay';
        overlay.innerHTML = `
            <span><i class="fas fa-heart"></i> ${post.likes || 0}</span>
            <span><i class="fas fa-comment"></i> ${post.commentsByUser?.length || 0}</span>
        `;
        
        imgContainer.appendChild(img);
        imgContainer.appendChild(overlay);
        postElement.appendChild(imgContainer);
        postGrid.appendChild(postElement);
    });
}


function renderUserData(userData) {
    const headerDiv = document.querySelector('.header');
    const DEFAULT_PROFILE_IMAGE = "https://media-hosting.imagekit.io/2c846b8d9ca54c16/307ce493-b254-4b2d-8ba4-d12c080d6651.jpg?Expires=1840637625&Key-Pair-Id=K2ZIVPTIP2VGHC&Signature=bCfG18Rqw08PCyE08pU44XUOUme1kI5BS0Vqmk5cichSkXJCijkqFqBj1S2PtkU1LDWBzPNVzI8AJIl~7Ic2V5F0cWyenMI9~snof5e1BG7n0raGTzrCg1khLO2vLsg06ubdA28FuvRIEEe74zk5O~-MkOb23mhFRmy~CsyX~lvyIkqotBXWtiv5BP~WgBLCO0tz6TXsOHR~nyOC6fFVw8MKbkR24G1ekWPCuzYGAi1nei8h1BnMt0uGz5-3GDSqwNIOYruBKo6eKVcWTPpiqpxHiKiPzGJQT33kyMdwjoP3oruxE8a1sgUSO6CEkpN~7YNXVrMsdPPDY-m6ynUg~A__";

    // Clear existing header content
    headerDiv.innerHTML = `
        <img src="${userData.profileImage || DEFAULT_PROFILE_IMAGE}" alt="Profile Image">
        <div class="stats-container">
            <div class="stat">
                <div class="stat-number">${userData.posts || 0}</div>
                <div class="stat-label">posts</div>
            </div>
            <div class="stat">
                <div class="stat-number">${userData.followers || 0}</div>
                <div class="stat-label">followers</div>
            </div>
            <div class="stat">
                <div class="stat-number">${userData.following || 0}</div>
                <div class="stat-label">following</div>
            </div>
        </div>
        <div class="postUsername">${userData.userName} ${userData.verified ? '<i class="fas fa-check-circle verified-badge"></i>' : ''}</div>
        <div class="full-name">${userData.fullName || ''}</div>
        <div class="bio">${userData.bio || ''}</div>
        ${userData.website ? `<a href="${userData.website.startsWith('http') ? userData.website : 'https://' + userData.website}" class="website" target="_blank">${userData.website}</a>` : ''}
    `;
}

