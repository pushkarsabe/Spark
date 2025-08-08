    let currentUser = null;
let allUserData = null;
let selectedGroupId = null;
let currentMessages = []; // Added to maintain message state

function decodeToken(token) {
    if (!token) {
        console.warn('No token provided.');
        return null;
    }

    try {
        const base64Url = token.split('.')[1]; // Get payload part
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(atob(base64).split('').map(function (c) {
            return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
        }).join(''));

        const decoded = JSON.parse(jsonPayload);

        console.log('Decoded token:', decoded);
        return decoded;
    } catch (error) {
        console.error('Error decoding token:', error.message);
        return null;
    }
}

function showMessage(text, type = 'success') {
    const container = document.getElementById('message-container');

    const message = document.createElement('div');
    message.className = `notification-message ${type}`;
    message.innerText = text;

    container.appendChild(message);

    setTimeout(() => {
        container.removeChild(message);
    }, 3000);
}

// Show popup
function addUser() {
    document.getElementById('popup').classList.remove('hidden');
    document.getElementById('searchUser').focus();
}

// Close popup
function closePopup() {
    document.getElementById('popup').classList.add('hidden');
    document.getElementById('searchUser').value = '';
    document.getElementById('suggestedUsers').innerHTML = '';
}

// Initialize the application
async function initializeApp() {
    console.log('Initializing application');
    const token = localStorage.getItem("token");
    console.log('token = ', token);
    const user = decodeToken(token);

    if (user) {
        console.log('User ID:', user.userid);
    } else {
        console.log('Invalid user token');
        showMessage("Invalid user token", 'failure');
        return;
    }

    if (!token) {
        showMessage("No token found.", 'failure');
        return;
    }

    try {
        // Fetch all other users
        const response = await axios.get("http://localhost:5000/user/userAlldata", {
            headers: {
                Authorization: `${token}`
            }
        });

        const userData = response.data.allUserData;
        console.log('Fetched all user data:', userData);

        // Filter out current user from the list
        allUserData = userData.filter(u => u._id.toString() !== user.userid.toString());
        console.log('Filtered user data:', allUserData);


        // Fetch current user data
        const currentUserResponse = await axios.get("http://localhost:5000/user/userData", {
            headers: {
                Authorization: `${token}`
            }
        });
        currentUser = currentUserResponse.data.singleUserData;
        console.log('Current user data:', currentUser);


        // Fetch user's groups
        const groupResponse = await axios.get("http://localhost:5000/group/getallData", {
            headers: {
                Authorization: `${token}`
            }
        });
        const groupData = groupResponse.data.groups;
        console.log('Fetched group data:', groupData);  
        // Display groups in the UI
        displayGroups(groupData);

    } catch (err) {
        console.error("Error fetching initial data:", err);
        showMessage("Failed to load data. Please try again.", 'failure');
    }
}

// Display groups on the userList 
function displayGroups(groupData) {
    const userList = document.getElementById('userList');

    // Clear previous user list if needed
    userList.innerHTML = '';

    if (groupData && groupData.length !== 0) {
        // Append groups to userList
        groupData.forEach(group => {
            const groupItem = document.createElement('div');
            groupItem.classList.add('user-item');
            groupItem.dataset.groupId = group._id; // Add data attribute for easier selection

            // Display group name (if missing, fallback text)
            groupItem.innerHTML = `
            <a href="#" class="group-link">${group.name || 'Group'}</a>
           `;

            // Set up click event to load the chat
            groupItem.onclick = (event) => {
                event.preventDefault();
                selectGroup(group);
            };

            userList.appendChild(groupItem);
        });
    } else {
        userList.innerHTML = '<div class="no-groups-message">No groups available</div>';
    }
}

// Select a group and load its messages
async function selectGroup(group) {
    console.log("Selecting group:", group);

    if (!group || !group._id) {
        console.error("Invalid group object:", group);
        showMessage("Invalid group selected", 'failure');
        return;
    }

    // Update UI to show this is the active group
    const userItems = document.querySelectorAll('.user-item');
    userItems.forEach(item => item.classList.remove('active'));

    // Add active class to the clicked group
    const clickedGroup = document.querySelector(`.user-item[data-group-id="${group._id}"]`);
    if (clickedGroup) {
        clickedGroup.classList.add('active');
    }

    // Update header with group name
    const groupName = group.name || 'Chat Group';
    document.getElementById('chatUserName').textContent = groupName;

    // Set the selected group ID
    selectedGroupId = group._id;
    localStorage.setItem('groupId', group._id);

    try {
        // Fetch messages for this group
        await loadGroupMessages(group._id);
    } catch (error) {
        console.error("Error loading group messages:", error);
        showMessage("Failed to load messages", 'failure');
    }
}

// Load messages for a specific group
async function loadGroupMessages(groupId) {
    const token = localStorage.getItem("token");

    if (!token) {
        showMessage("No token found", 'failure');
        return;
    }

    try {
        const response = await axios.get(`http://localhost:5000/chat/${groupId}`, {
            headers: {
                Authorization: `${token}`
            }
        });

        const messages = response.data.messages;
        console.log('Fetched messages:', messages);

        // Store messages in our local state
        currentMessages = messages || [];

        // Display messages
        displayMessages(currentMessages);
    } catch (error) {
        console.error("Error fetching messages:", error);
        showMessage("Failed to load messages", 'failure');
    }
}

// Display messages in the chat area
function displayMessages(messages) {
    const chatMessages = document.getElementById('chatMessages');

    // Clear existing messages
    chatMessages.innerHTML = '';

    if (!messages || messages.length === 0) {
        chatMessages.innerHTML = '<div class="no-messages">No messages yet. Start the conversation!</div>';
        return;
    }

    messages.forEach(message => {
        appendMessageToUI(message);
    });

    // Scroll to the bottom of the chat
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// Append a single message to the UI
function appendMessageToUI(message) {
    if (!message || !message.sender) {
        console.error("Invalid message format:", message);
        return;
    }
    console.log('appendMessageToUI message = ', message);

    const chatMessages = document.getElementById('chatMessages');

    // Remove "no messages" notice if it exists
    const noMessagesDiv = chatMessages.querySelector('.no-messages');
    if (noMessagesDiv) {
        chatMessages.removeChild(noMessagesDiv);
    }

    const messageDiv = document.createElement('div');
    const isCurrentUser = currentUser && message.sender === currentUser._id;
    console.log('isCurrentUser = ', isCurrentUser);
    console.log('currentUser = ', currentUser);


    messageDiv.classList.add('chat-message');
    messageDiv.classList.add(isCurrentUser ? 'outgoing' : 'incoming');
    messageDiv.dataset.messageId = message._id; // Add data attribute for future reference

    messageDiv.innerHTML = `
        <div class="message-content">
            <div class="message-sender">${isCurrentUser ? 'You' : message.sender.fullName}</div>
            <div class="message-text">${message.text}</div>
            <div class="message-time">${formatMessageTime(message.createdAt)}</div> 
        </div>
    `;

    chatMessages.appendChild(messageDiv);

    // Scroll to the bottom
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// Format timestamp for messages
function formatMessageTime(timestamp) {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

// Search for users to add to a group
function searchUser() {
    console.log("searchUser");

    const query = document.getElementById('searchUser').value.trim();
    const suggestedUsers = document.getElementById('suggestedUsers');
    const token = localStorage.getItem("token");
    console.log('query = ', query);
    console.log('token = ', token);

    // Clear previous results
    suggestedUsers.innerHTML = '';

    if (query.length === 0) return;
    if (!token) {
        showMessage("No token found.", 'failure');
        return;
    }

    const filteredUsers = allUserData.filter(user =>
        user.fullName.toLowerCase().includes(query.toLowerCase())
    );
    console.log('filteredUsers = ', filteredUsers);

    if (filteredUsers.length === 0) {
        suggestedUsers.innerHTML = '<div class="no-results">No users found</div>';
        return;
    }

    filteredUsers.forEach(user => {
        const userItem = document.createElement('div');
        userItem.classList.add('user-item');

        userItem.innerHTML = `
            <span class="user-name">${user.fullName}</span>
        `;

        userItem.onclick = () => {
            addUserToList(user.fullName, user._id);
        };
        suggestedUsers.appendChild(userItem);
    });
}

// Add selected user to create a new group
async function addUserToList(userName, userid) {
    console.log("addUserToList fullName:", userName + '- userid', userid);

    const token = localStorage.getItem("token");
    console.log('token =', token);

    if (!token) {
        showMessage("No token found. Please login again.", 'failure');
        setTimeout(() => {
            window.location.href = "./login.html";
        }, 2500);
        return;
    }

    try {
        const response = await axios.post(
            "http://localhost:5000/group/",
            {
                participantIds: userid,
                isGroup: true,
                name: ''
            },
            {
                headers: {
                    Authorization: `${token}`
                }
            }
        );

        console.log('Group created successfully:', response.data.group);
        showMessage("Group created successfully!", 'success');

        if (response.data && response.data.group) {
            const newGroup = response.data.group;

            // Add new group to UI
            const userList = document.getElementById('userList');

            // Remove "no groups" message if it exists
            const noGroupsMessage = userList.querySelector('.no-groups-message');
            if (noGroupsMessage) {
                userList.removeChild(noGroupsMessage);
            }

            const groupItem = document.createElement('div');
            groupItem.classList.add('user-item');
            groupItem.dataset.groupId = newGroup._id;

            groupItem.innerHTML = `
                <div class="group-info">
                    <span class="group-name">${newGroup.name || userName}</span>
                </div>
            `;

            groupItem.onclick = (event) => {
                event.preventDefault();
                selectGroup(newGroup);
            };

            userList.appendChild(groupItem);

            // Select the new group immediately
            selectGroup(newGroup);
            // showMessage("Chat created successfully", 'success');
        }

        // Close the popup
        closePopup();

    } catch (error) {
        console.error('Error creating group:', error);

        if (error.response && error.response.status === 400) {
            showMessage(`At least two participants are required`, 'failure');
        }
        else if (error.response && error.response.status === 401) {
            showMessage(`Group already exists create other one`, 'failure');
        }
        else if (error.response) {
            showMessage(`Error: ${error.response.data.message}`, 'failure');
        }
        else {
            showMessage('Network Error. Please try again later.', 'failure');
        }
    }
}

// Send message
async function sendMessage() {
    console.log("sendMessage");
    const messageInput = document.getElementById('messageInput');
    const messageText = messageInput.value.trim();

    if (!messageText || messageText ==='') return;

    const groupId = localStorage.getItem('groupId');
    const token = localStorage.getItem("token");
    console.log('groupId:', groupId);
    console.log('token:', token);

    if (!groupId) {
        showMessage("Please select a chat first", 'failure');
        return;
    }

    if (!token) {
        showMessage("Authentication required", 'failure');
        return;
    }

    try {
        // Send message to server
        const response = await axios.post(
            "http://localhost:5000/chat/send",
            {
                groupId: groupId,
                content: messageText
            },
            {
                headers: {
                    Authorization: `${token}`
                }
            }
        );

        console.log('Message sent:', response.data);

        if (response.data && response.data.newMessage) {
            // Add new message to our local state
            currentMessages.push(response.data.newMessage);

            // Add message to UI
            appendMessageToUI(response.data.newMessage);

            // Clear input
            messageInput.value = '';
        }
    } catch (error) {
        console.error("Error sending message:", error);
        showMessage("Failed to send message", 'failure');
    }
}

// Set up event listeners
function setupEventListeners() {
    // Message input - send on Enter key
    const messageInput = document.getElementById('messageInput');
    if (messageInput) {
        messageInput.addEventListener('keypress', (event) => {
            if (event.key === 'Enter') {
                event.preventDefault();
                sendMessage();
            }
        });
    }

    // Send button
    const sendButton = document.getElementById('sendButton');
    if (sendButton) {
        sendButton.addEventListener('click', (event) => {
            event.preventDefault();
            sendMessage();
        });
    }

    // Add user button
    const addUserButton = document.getElementById('addUserButton');
    if (addUserButton) {
        addUserButton.addEventListener('click', addUser);
    }

    // Close popup button
    const closePopupButton = document.getElementById('closePopup');
    if (closePopupButton) {
        closePopupButton.addEventListener('click', closePopup);
    }

    // Search user input
    const searchUserInput = document.getElementById('searchUser');
    if (searchUserInput) {
        searchUserInput.addEventListener('input', searchUser);
    }
}

// Initialize application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    console.log("DOM fully loaded");
    // Remove the groupId if exists after reloading the page 
    const groupId = localStorage.getItem("groupId");
    console.log('groupId before removal = ', groupId);
    if (groupId) {
        localStorage.removeItem("groupId");
    }
    const newGroupId = localStorage.getItem("groupId");
    console.log('groupId after removal = ', newGroupId);

    initializeApp();
    setupEventListeners();
});