console.log('user js');

let uderDataForUpdating;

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
    const token = localStorage.getItem("token"); // or use cookies/session if needed
    console.log('token = ' + token);

    if (!token) {
        showMessage("No token found.", 'failure');
        setTimeout(() => {
            window.location.href = "./login.html"
        }, 2500);
        return;
    }
    try {

        const response = await axios.get("http://localhost:5000/user/userData", {
            headers: {
                Authorization: `${token}`
            }
        });

        const userData = response.data.singleUserData;
        uderDataForUpdating = userData;
        console.log('Fetched user data on load:', userData);
        console.log('fullName:', userData.fullName) || '';
        console.log('bio:', userData.bio) || '';

        //set the user profile with fetched data
        setUserProfile(userData);

        //fetch post data
        const response1 = await axios.get("http://localhost:5000/post/getAll", {
            headers: {
                Authorization: `${token}`
            }
        });
        posts = response1.data.allPostData;
        console.log('Posts received:', posts);
        //render the post data inside the card
        renderUserPosts(posts);

    } catch (err) {
        console.error("Error fetching user data:", err);
        showMessage("Failed to fetch profile data.", 'failure');
    }

})//DOMContentLoaded

function setUserProfile(userData) {
    console.log('setUserProfile');

    const usernameElement = document.querySelector(".userProfileInfo .username");
    if (usernameElement) usernameElement.textContent = userData.fullName || 'Username';

    const bioElement = document.querySelector(".userProfileInfo .bio");
    if (bioElement) bioElement.innerHTML = `${userData.bio || ''}`;

    const profilePicElement = document.querySelector(".profile-pic img");
    if (profilePicElement) {
        if (userData.profileImage) {
            profilePicElement.src = userData.profileImage;
        }
        else {
            profilePicElement.src = "https://i.pravatar.cc/150?img=12";
        }
    }
    // console.log('posts = ' + userData.posts);

    const statsSpans = document.querySelectorAll(".userProfileInfo .stats span");
    if (userData) {
        statsSpans[0].innerHTML = `<strong>${userData.posts}</strong> posts`;
        statsSpans[1].innerHTML = `<strong>${userData.followers || 0}</strong> follower`;
        statsSpans[2].innerHTML = `<strong>${userData.following || 0}</strong> following`;
    }

}//setUserProfile


function openEditUserPopup() {
    document.getElementById("editProfileModal").style.display = "block";
    // call the function to load all the data to the form
    editUserProfile();
}

function closeModal() {
    document.getElementById("editProfileModal").style.display = "none";
}

async function editUserProfile() {
    const token = localStorage.getItem("token");

    if (!token) {
        showMessage("No token found.", 'failure');
        return;
    }

    try {
        // Fetch user profile data from backend
        const response = await axios.get("http://localhost:5000/user/userData", {
            headers: {
                Authorization: `${token}`
            }
        });

        const userData = response.data.singleUserData;
        console.log('Editing user:', userData);

        // Populate form fields with existing user data
        document.getElementById("fullName").value = userData.fullName || '';
        document.getElementById("gender").value = userData.gender || '';
        document.getElementById("website").value = userData.website || '';
        document.getElementById("bio").value = userData.bio || '';
        document.getElementById("setUserName").value = userData.userName || '';
        
        // Optional: You can't populate file input for security reasons,
        // but you can preview the current profile image if desired.

        // Open the modal
        // document.getElementById("editProfileModal").style.display = "block";

    } catch (err) {
        console.error("Error loading profile data:", err);
        showMessage("Failed to load profile data.", 'failure');
    }
}//editUserProfile


document.getElementById('editProfileForm').addEventListener('submit', updateUserProfile);

async function updateUserProfile(e) {
    e.preventDefault(); // Prevent default form submission
    console.log('updateUserProfile');

    const fullName = document.getElementById("fullName").value;
    const gender = document.getElementById("gender").value;
    const website = document.getElementById("website").value;
    const bio = document.getElementById("bio").value;
    const setUserName = document.getElementById("setUserName").value;
    const profileImage = document.getElementById("profileImage").files[0];
    console.log('bio =', bio);
    console.log('fullName =', fullName);
    console.log('gender =', gender);
    console.log('website =', website);
    console.log('setUserName =', setUserName);

    const token = localStorage.getItem("token");
    if (!token) {
        showMessage("No token found.", 'failure');
        return;
    }

    const formData = new FormData();
    formData.append("fullName", fullName);
    formData.append("gender", gender);
    formData.append("website", website);
    formData.append("bio", bio);
    formData.append("setUserName", setUserName);

    if (profileImage) {
        formData.append("profileImage", profileImage);
    }

    console.log('formData =', formData);

    try {
        const response = await axios.put("http://localhost:5000/user/user-update", formData, {
            headers: {
                Authorization: token,
                "Content-Type": "multipart/form-data"
            }
        });

        console.log("Update response:", response);
        showMessage("Profile updated successfully!", "success");

        closeModal(); // Close modal on success

        // update this global variable to update the user profile
        uderDataForUpdating = response.data.updatedUser;
        console.log("Update uderDataForUpdating:", uderDataForUpdating);
        //update the user profile here
        setUserProfile(uderDataForUpdating);

    } catch (err) {
        console.error("Error updating user:", err);
        showMessage("Failed to update profile. Please try again.", "failure");
    }
}//updateUserProfile


function renderUserPosts(posts) {
    console.log('renderUserPosts', posts);
    const userPostDiv = document.getElementById("userPostDiv");
    userPostDiv.innerHTML = ""; // Clear existing posts

    posts.forEach((post, index) => {
        const card = document.createElement("div");
        card.className = "post-card fade-in";
        card.style.animationDelay = `${index * 100}ms`;
        card.id = post._id;

        // Use the nested structure with post-img-container
        card.innerHTML = `
            <div class="post-img-container">
                <img src="${post.image}" alt="User Post" loading="lazy" />
            </div>
        `;

        // Add click event to open the post
        card.addEventListener('click', () => {
            console.log('Post clicked:', post);
            openPostPopup(post);
        });

        userPostDiv.appendChild(card);
    });

    // Add placeholders if needed to maintain 3-column layout
    const remainingSlots = posts.length % 3 === 0 ? 0 : 3 - (posts.length % 3);
    if (remainingSlots > 0 && posts.length < 3) {
        for (let i = 0; i < remainingSlots; i++) {
            const placeholder = document.createElement("div");
            placeholder.className = "post-card placeholder";
            placeholder.style.visibility = "hidden";
            userPostDiv.appendChild(placeholder);
        }
    }
}//renderUserPosts



function openPostPopup(post) {
    console.log('Opening Post:', post);
    // console.log('uderDataForUpdating :', uderDataForUpdating);

    document.getElementById('popupImage').src = post.image;
    document.getElementById('popupUsername').innerText = uderDataForUpdating.fullName;
    document.getElementById('popupComment').innerText = post.comment;
    document.getElementById('popupLikeCount').innerText = post.likes || 0;

    document.getElementById('postPopup').classList.remove('hidden');
}

// Close popup if clicking outside
document.getElementById('postPopup').addEventListener('click', function () {
    document.getElementById('postPopup').classList.add('hidden');
});












