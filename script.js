
// VEYORA CIVIC - Supabase Connection

const SUPABASE_URL = "https://hydmsultsmclvgydnizy.supabase.co";

const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_jyUpqy7JBP8ascw74dkfVA_qMufEbHq";

// Create Supabase client
const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
);

// Check connection
async function testSupabaseConnection() {
    const { data, error } = await supabaseClient.auth.getSession();

    if (error) {
        console.error("Supabase connection error:", error.message);
        return;
    }

    console.log("VEYORA CIVIC: Supabase initialized successfully!");
}

testSupabaseConnection();

// VEYORA CIVIC - PAGE NAVIGATION

function showPage(pageId) {
    document.getElementById("home-page").style.display = "none";
    document.getElementById("login").style.display = "none";
    document.getElementById("signup").style.display = "none";
    document.getElementById("reset-password").style.display = "none";
    document.getElementById("dashboard").style.display = "none";
    document.getElementById("admin-dashboard").style.display = "none";
    const selectedPage = document.getElementById(pageId);

    if (
    pageId === "dashboard" ||
    pageId === "admin-dashboard"
)  {
        selectedPage.style.display = "block";
    } else {
        selectedPage.style.display = "flex";
    }

    window.scrollTo(0, 0);
}

// Handle navigation links
document.querySelectorAll('a[href="#login"]').forEach(function (link) {
    link.addEventListener("click", function (event) {
        event.preventDefault();
        showPage("login");
    });
});

document.querySelectorAll('a[href="#signup"]').forEach(function (link) {
    link.addEventListener("click", function (event) {
        event.preventDefault();
        showPage("signup");
    });
});

document.querySelectorAll('a[href="#"]').forEach(function (link) {
    if (link.classList.contains("logo")) {
        link.addEventListener("click", function (event) {
            event.preventDefault();
            showPage("home-page");
        });
    }
});



// VEYORA CIVIC - CITIZEN SIGNUP

const signupForm = document.getElementById("signup-form");

signupForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const fullName = document.getElementById("full-name").value.trim();
    const email = document.getElementById("signup-email").value.trim();
    const phone = document.getElementById("signup-phone").value.trim();
    const password = document.getElementById("signup-password").value;

    const message = document.getElementById("signup-message");
    const button = signupForm.querySelector('button[type="submit"]');

    button.disabled = true;
    button.textContent = "Creating account...";
    message.textContent = "";

    try {
        const { data, error } = await supabaseClient.auth.signUp({
            email: email,
            password: password,
            options: {
                emailRedirectTo: "http://127.0.0.1:5500/index.html",
                data: {
                    full_name: fullName,
                    phone: phone
                }
            }
        });

        if (error) {
            throw error;
        }

        message.textContent =
            "Registration successful! Please check your email for the confirmation link.";

        signupForm.reset();

        console.log("VEYORA CIVIC: Citizen registration successful!", data);

    } catch (error) {
        message.textContent = error.message;
        console.error("Signup error:", error.message);

    } finally {
        button.disabled = false;
        button.textContent = "Create Account";
    }
});

// VEYORA CIVIC - CITIZEN LOGIN

const loginForm = document.getElementById("login-form");

loginForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const email = document.getElementById("login-email").value.trim();
    const password = document.getElementById("login-password").value;

    const message = document.getElementById("login-message");
    const button = loginForm.querySelector('button[type="submit"]');

    button.disabled = true;
    button.textContent = "Logging in...";
    message.textContent = "";

    try {
        const { data, error } =
            await supabaseClient.auth.signInWithPassword({
                email: email,
                password: password
            });

        if (error) {
            throw error;
            
        }

// Show the citizen dashboard after successful login

// Show the citizen dashboard after successful login

showPage("dashboard");

// Initialize the interactive map
initializeIssueMap();

document.getElementById("citizen-name").textContent =
    data.user.user_metadata.full_name || "Citizen";

document.getElementById("citizen-email").textContent =
    data.user.email;
    
// Fetch the logged-in user's profile and role
const { data: profile, error: profileError } = await supabaseClient
    .from("profiles")
    .select("role")
    .eq("id", data.user.id)
    .single();

if (profileError) throw profileError;

// Display account details
document.getElementById("citizen-name").textContent =
    data.user.user_metadata.full_name || "Citizen";

document.getElementById("citizen-email").textContent =
    data.user.email;

// Open the appropriate dashboard
if (profile.role === "admin") {
    showPage("admin-dashboard");
    loadAllComplaints();
    console.log("VEYORA: Admin logged in!");
} else {
    showPage("dashboard");
    initializeIssueMap();
    loadMyComplaints(data.user.id);
    startNotificationAutoRefresh(data.user.id);
    console.log("VEYORA: Citizen logged in!");
}



        message.textContent = "Login successful! Welcome to VEYORA CIVIC.";

        console.log("Citizen logged in:", data.user);

    } catch (error) {
        message.textContent = error.message;
        console.error("Login error:", error.message);

    } finally {
        button.disabled = false;
        button.textContent = "Login";
    }
});

// VEYORA CIVIC - SUBMIT CIVIC COMPLAINT

const complaintForm = document.getElementById("complaint-form");

complaintForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const category = document.getElementById("complaint-category").value;
    const description = document.getElementById("complaint-description").value.trim();
    const location = document.getElementById("complaint-location").value.trim();
    const latitude = document.getElementById("complaint-latitude").value;
const longitude = document.getElementById("complaint-longitude").value;
    const photoFile = document.getElementById("complaint-photo").files[0];
    const message = document.getElementById("complaint-message");
    const button = complaintForm.querySelector('button[type="submit"]');

    button.disabled = true;
    button.textContent = "Submitting...";
    message.textContent = "";

    try {
        // Get the currently logged-in citizen
        const { data: { user }, error: userError } =
            await supabaseClient.auth.getUser();

        if (userError) throw userError;

        if (!user) {
            throw new Error("Please log in before submitting a complaint.");
        }

        // Save the complaint in Supabase
        
// Upload the photograph if the citizen selected one
let photoPath = null;

if (photoFile) {
    if (!photoFile.type.startsWith("image/")) {
        throw new Error("Please select a valid image.");
    }

    if (photoFile.size > 5 * 1024 * 1024) {
        throw new Error("Image must be smaller than 5 MB.");
    }

    const fileExtension = photoFile.name.split(".").pop();
    photoPath = `${user.id}/${crypto.randomUUID()}.${fileExtension}`;

    const { error: uploadError } = await supabaseClient
        .storage
        .from("complaint-images")
        .upload(photoPath, photoFile, {
            contentType: photoFile.type,
            upsert: false
        });

    if (uploadError) throw uploadError;
}

let aiAnalysis = null;

try {
    message.textContent = "Analyzing your complaint with AI...";

    const imageBase64 = photoFile
        ? await convertImageToBase64(photoFile)
        : null;

    const { data: aiData, error: aiError } =
        await supabaseClient.functions.invoke(
            "analyze-complaint",
            {
                body: {
                    category: category,
                    description: description,
                    imageBase64: imageBase64,
                    mimeType: photoFile ? photoFile.type : null
                }
            }
        );

    if (aiError) throw aiError;

    if (aiData && aiData.success) {
        aiAnalysis = aiData.analysis;
        console.log("VEYORA AI Analysis:", aiAnalysis);
    }

} catch (aiError) {
    console.error("AI analysis failed:", aiError);
    message.textContent =
        "AI analysis unavailable. Saving your complaint...";
}

// Save complaint details and photograph path
const { data, error } = await supabaseClient
    .from("complaints")
    .insert({
    reporter_id: user.id,
    category: category,
    description: description,
    location: location,
    photo_url: photoPath,
    status: "submitted",

    priority: aiAnalysis
        ? aiAnalysis.priority.toLowerCase()
        : "medium",

    ai_summary: aiAnalysis?.summary || null,
    ai_detected_category: aiAnalysis?.detected_category || null,
    recommended_department: aiAnalysis?.recommended_department || null,
    ai_reasoning: aiAnalysis?.reasoning || null,
    ai_safety_note: aiAnalysis?.safety_note || null
    })
    .select("id")
    .single();

if (error) throw error;


        if (error) throw error;

        message.textContent =
            "Complaint submitted successfully! Your Complaint ID: " + data.id;

        complaintForm.reset();

        console.log("VEYORA CIVIC: Complaint saved!", data);

    } catch (error) {
        message.textContent = error.message;
        console.error("Complaint submission error:", error);

    } finally {
        button.disabled = false;
        button.textContent = "Submit Complaint";
    }
});

// VEYORA CIVIC - LOAD MY COMPLAINTS

async function loadMyComplaints(userId) {
    const complaintsList = document.getElementById("complaints-list");

    complaintsList.textContent = "Loading your complaints...";

    try {
        const { data, error } = await supabaseClient
            .from("complaints")
            .select("id, category, location, status, created_at")
            .eq("reporter_id", userId)
            .order("created_at", { ascending: false });

        if (error) throw error;

        complaintsList.replaceChildren();

        if (data.length === 0) {
            complaintsList.textContent =
                "You haven't submitted any complaints yet.";
            return;
        }

        // Fetch status history for these complaints
        const complaintIds = data.map(complaint => complaint.id);

        const { data: updates, error: updatesError } =
            await supabaseClient
                .from("complaint_updates")
                .select("complaint_id, old_status, new_status, note, created_at")
                .in("complaint_id", complaintIds)
                .order("created_at", { ascending: true });

        if (updatesError) {
            console.error("Status history loading error:", updatesError);
        }

        data.forEach(function (complaint) {
            const card = document.createElement("div");
            card.style.padding = "15px";
            card.style.marginTop = "15px";
            card.style.border = "1px solid #d5dce5";
            card.style.borderRadius = "10px";

            const category = document.createElement("h4");
            category.textContent = complaint.category;

            const id = document.createElement("p");
            id.textContent = "Complaint ID: " + complaint.id;

            const location = document.createElement("p");
            location.textContent =
                "Location: " + (complaint.location || "Not provided");

            const status = document.createElement("p");
            status.textContent =
                "Current Status: " + complaint.status.replaceAll("_", " ");

            const date = document.createElement("p");
            date.textContent = "Submitted: " +
                new Date(complaint.created_at).toLocaleString();

            // Status history section
            const historyTitle = document.createElement("h4");
            historyTitle.textContent = "Complaint Status History";
            historyTitle.style.marginTop = "18px";

            const historyList = document.createElement("div");

            const complaintUpdates = (updates || []).filter(
                update => update.complaint_id === complaint.id
            );

            if (updatesError || complaintUpdates.length === 0) {
                historyList.textContent =
                    "No status updates recorded yet.";
            } else {
                complaintUpdates.forEach(function (update) {
                    const historyItem = document.createElement("p");

                    const newStatus =
                        update.new_status.replaceAll("_", " ");

                    historyItem.textContent =
                        newStatus + " — " +
                        new Date(update.created_at).toLocaleString() +
                        (update.note ? " | " + update.note : "");

                    historyItem.style.padding = "8px 0";
                    historyItem.style.borderBottom =
                        "1px solid #e2e8f0";

                    historyList.appendChild(historyItem);
                });
            }

            card.append(
                category,
                id,
                location,
                status,
                date,
                historyTitle,
                historyList
            );

            complaintsList.appendChild(card);
        });

    } catch (error) {
        complaintsList.textContent =
            "Could not load complaints: " + error.message;

        console.error("Complaint loading error:", error);
    }
}


// VEYORA CIVIC - PHOTO PREVIEW

const photoInput = document.getElementById("complaint-photo");
const photoPreview = document.getElementById("photo-preview");

photoInput.addEventListener("change", function () {
    photoPreview.replaceChildren();

    const file = photoInput.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
        photoPreview.textContent = "Please select an image file.";
        photoInput.value = "";
        return;
    }

    const image = document.createElement("img");

    image.src = URL.createObjectURL(file);
    image.alt = "Selected complaint photo";
    image.style.width = "200px";
    image.style.maxHeight = "200px";
    image.style.objectFit = "cover";
    image.style.borderRadius = "10px";
    image.style.marginTop = "12px";

    photoPreview.appendChild(image);
});

// =====================================
// VEYORA CIVIC - INTERACTIVE ISSUE MAP
// =====================================

let issueMap;
let issueMarker;

function updateSelectedLocation(latitude, longitude) {

    document.getElementById("complaint-latitude").value = latitude;
    document.getElementById("complaint-longitude").value = longitude;

    document.getElementById("map-message").textContent =
        "Location selected: " +
        latitude.toFixed(6) + ", " +
        longitude.toFixed(6);

    document.getElementById("map-message").style.color = "#2563eb";
}

function initializeIssueMap() {

    if (issueMap) {
        issueMap.invalidateSize();
        return;
    }

    // Start with a general view of India
    issueMap = L.map("issue-map").setView([20.5937, 78.9629], 5);

    // Load OpenStreetMap tiles
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19
    }).addTo(issueMap);

    // Select a location by clicking the map
    issueMap.on("click", function (event) {

        const latitude = event.latlng.lat;
        const longitude = event.latlng.lng;

        if (issueMarker) {
            issueMarker.setLatLng(event.latlng);
        } else {
            issueMarker = L.marker(event.latlng, {
                draggable: true
            }).addTo(issueMap);

            // Update coordinates when marker is dragged
            issueMarker.on("dragend", function (event) {
                const position = event.target.getLatLng();

                updateSelectedLocation(
                    position.lat,
                    position.lng
                );
            });
        }

        updateSelectedLocation(latitude, longitude);
    });

    // Make sure the map displays at the correct size
    issueMap.invalidateSize();
}


// Use the citizen's current location
document.getElementById("use-current-location")
    .addEventListener("click", function () {

        const mapMessage = document.getElementById("map-message");

        if (!navigator.geolocation) {
            mapMessage.textContent =
                "Location detection is not supported by your browser.";
            return;
        }

        mapMessage.textContent = "Detecting your current location...";

        navigator.geolocation.getCurrentPosition(

            function (position) {

                const latitude = position.coords.latitude;
                const longitude = position.coords.longitude;

                const selectedPosition = [latitude, longitude];

                issueMap.setView(selectedPosition, 17);

                if (issueMarker) {
                    issueMarker.setLatLng(selectedPosition);
                } else {
                    issueMarker = L.marker(selectedPosition, {
                        draggable: true
                    }).addTo(issueMap);

                    issueMarker.on("dragend", function (event) {
                        const newPosition = event.target.getLatLng();

                        updateSelectedLocation(
                            newPosition.lat,
                            newPosition.lng
                        );
                    });
                }

                updateSelectedLocation(latitude, longitude);
            },

            function (error) {

                if (error.code === 1) {
                    mapMessage.textContent =
                        "Location permission denied. Please allow location access.";
                } else {
                    mapMessage.textContent =
                        "Unable to detect your location. Please select it manually on the map.";
                }
            },

            {
                enableHighAccuracy: true,
                timeout: 10000
            }
        );
    });

async function convertImageToBase64(file) {
    if (!file) return null;

    const dataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader();

        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(
            new Error("Unable to read the selected image.")
        );

        reader.readAsDataURL(file);
    });

    return dataUrl.split(",")[1];
}

async function loadAllComplaints() {
    const complaintsContainer =
        document.getElementById("admin-complaints-list");

    complaintsContainer.textContent = "Loading complaints...";

    try {
        const { data: complaints, error } = await supabaseClient
            .from("complaints")
            .select(`
                id,
                reporter_id,
                photo_url,
                category,
                description,
                location,
                status,
                priority,
                ai_summary,
                recommended_department,
                created_at
            `)
            .order("created_at", { ascending: false });

        if (error) throw error;

// Fetch citizen profile details
const reporterIds = [
    ...new Set(complaints.map(complaint => complaint.reporter_id).filter(Boolean))
];

let profiles = [];

if (reporterIds.length > 0) {
    const { data: profileData, error: profileError } =
        await supabaseClient
            .from("profiles")
            .select("id, full_name, phone")
            .in("id", reporterIds);

    if (profileError) throw profileError;

    profiles = profileData || [];
}


        const total = complaints.length;
        const pending = complaints.filter(
            complaint => complaint.status === "submitted" ||
                         complaint.status === "under_review"
        ).length;
        const inProgress = complaints.filter(
            complaint => complaint.status === "in_progress"
        ).length;
        const resolved = complaints.filter(
            complaint => complaint.status === "resolved"
        ).length;

        document.getElementById("admin-total").textContent = total;
        document.getElementById("admin-pending").textContent = pending;
        document.getElementById("admin-progress").textContent = inProgress;
        document.getElementById("admin-resolved").textContent = resolved;

        complaintsContainer.replaceChildren();

        if (total === 0) {
            complaintsContainer.textContent = "No complaints found.";
            return;
        }

        complaints.forEach(async (complaint) => {
            const card = document.createElement("div");
            card.className = "admin-complaint-card";

            const title = document.createElement("h3");

const reporterProfile = profiles.find(
    profile => profile.id === complaint.reporter_id
);

const citizenName = document.createElement("p");
citizenName.textContent =
    "Submitted by: " + (reporterProfile?.full_name || "Unknown citizen");

const citizenPhone = document.createElement("p");
citizenPhone.textContent =
    "Phone: " + (reporterProfile?.phone || "Not provided");

            title.textContent = complaint.category;

            const description = document.createElement("p");
            description.textContent = complaint.description;

            const location = document.createElement("p");
            location.textContent = "Location: " + (complaint.location || "Not provided");

            const status = document.createElement("p");
            status.textContent = "Status: " + complaint.status;

            const priority = document.createElement("p");
            priority.textContent = "Priority: " + (complaint.priority || "Not assigned");

            const department = document.createElement("p");
            department.textContent = "Department: " + (complaint.recommended_department || "Not assigned");

            const aiSummary = document.createElement("p");
            aiSummary.textContent = "AI Summary: " + (complaint.ai_summary || "Not available");

            card.append(
                title,
                citizenName,
                citizenPhone,
                description,
                location,
                status,
                priority,
                department,
                aiSummary
            );

// Display uploaded complaint photograph
if (complaint.photo_url) {
    const { data: imageData, error: imageError } =
        await supabaseClient.storage
            .from("complaint-images")
            .createSignedUrl(complaint.photo_url, 3600);

    if (imageError) {
        console.error("Photo loading error:", imageError);
    } else if (imageData?.signedUrl) {
        const complaintImage = document.createElement("img");

        complaintImage.src = imageData.signedUrl;
        complaintImage.alt = "Citizen complaint photograph";
        complaintImage.style.width = "100%";
        complaintImage.style.maxWidth = "350px";
        complaintImage.style.height = "220px";
        complaintImage.style.objectFit = "cover";
        complaintImage.style.borderRadius = "12px";
        complaintImage.style.marginTop = "12px";

        card.appendChild(complaintImage);
    }
}


// Admin status update dropdown
const statusSelect = document.createElement("select");

const statusOptions = [
    { value: "submitted", label: "Submitted" },
    { value: "under_review", label: "Under Review" },
    { value: "in_progress", label: "In Progress" },
    { value: "resolved", label: "Resolved" },
    { value: "rejected", label: "Rejected" }
];

statusOptions.forEach(option => {
    const item = document.createElement("option");
    item.value = option.value;
    item.textContent = option.label;
    statusSelect.appendChild(item);
});

statusSelect.value = complaint.status;
statusSelect.style.padding = "10px";
statusSelect.style.marginTop = "12px";
statusSelect.style.borderRadius = "8px";

statusSelect.addEventListener("change", async function () {
    const newStatus = statusSelect.value;
    statusSelect.disabled = true;

    try {
        const { error } = await supabaseClient.rpc(
            "update_complaint_status",
            {
                p_complaint_id: complaint.id,
                p_new_status: newStatus,
                p_note: "Status updated by administrator."
            }
        );

        if (error) throw error;

        alert("Complaint status updated successfully!");

        await loadAllComplaints();

    } catch (error) {
        console.error("Status update failed:", error);
        alert("Could not update status: " + error.message);
        await loadAllComplaints();
    }
});

card.appendChild(statusSelect);

            complaintsContainer.appendChild(card);
            
        });

    } catch (error) {
        console.error("Admin complaint loading error:", error);
        complaintsContainer.textContent =
            "Unable to load complaints: " + error.message;
    }
}

// VEYORA: Load citizen in-app notifications

async function loadMyNotifications(userId) {
    const notificationsList =
        document.getElementById("notifications-list");

    const unreadCount =
        document.getElementById("unread-count");

    if (!notificationsList || !unreadCount) return;

    notificationsList.textContent = "Loading notifications...";

    try {
        const { data: notifications, error } = await supabaseClient
            .from("notifications")
            .select("id, complaint_id, message, is_read, created_at")
            .eq("user_id", userId)
            .eq("channel", "in_app")
            .order("created_at", { ascending: false });

        if (error) throw error;

        let unread = notifications.filter(
            notification => !notification.is_read
        ).length;

        unreadCount.textContent = unread + " New";

        notificationsList.replaceChildren();

        if (notifications.length === 0) {
            notificationsList.textContent =
                "You don't have any notifications yet.";
            return;
        }

        notifications.forEach(notification => {
            const item = document.createElement("div");
            item.className = "notification-item";

            const message = document.createElement("p");
            message.textContent = notification.message;

            const date = document.createElement("small");
            date.textContent = new Date(
                notification.created_at
            ).toLocaleString();

            if (!notification.is_read) {
                item.style.borderLeft = "4px solid #2563eb";
                item.style.fontWeight = "600";
            }

            
item.append(message, date);

item.style.cursor = notification.is_read ? "default" : "pointer";

item.addEventListener("click", async function () {

    if (notification.is_read) return;

    try {
        const { error } = await supabaseClient.rpc(
            "mark_notification_read",
            {
                p_notification_id: notification.id
            }
        );

        if (error) throw error;

        notification.is_read = true;

        item.style.borderLeft = "none";
        item.style.fontWeight = "normal";
        item.style.cursor = "default";

        unread = Math.max(0, unread - 1);
        unreadCount.textContent = unread + " New";

    } catch (error) {
        console.error("Mark notification read failed:", error);
        alert("Unable to mark notification as read.");
    }
});

notificationsList.appendChild(item);

        });

    } catch (error) {
        console.error("Notification loading error:", error);
        notificationsList.textContent =
            "Unable to load notifications: " + error.message;
    }
}

// VEYORA: Automatic notification refresh

let notificationRefreshInterval = null;

function startNotificationAutoRefresh(userId) {

    // Prevent duplicate refresh timers
    if (notificationRefreshInterval !== null) {
        clearInterval(notificationRefreshInterval);
    }

    // Load notifications immediately
    loadMyNotifications(userId);

    // Refresh every 30 seconds
    notificationRefreshInterval = setInterval(() => {
        loadMyNotifications(userId);
    }, 30000);
}

// VEYORA: Logout functionality

async function handleVeyoraLogout() {
    try {
        // Stop automatic notification refreshing
        if (notificationRefreshInterval !== null) {
            clearInterval(notificationRefreshInterval);
            notificationRefreshInterval = null;
        }

        // Sign out from Supabase
        const { error } = await supabaseClient.auth.signOut();

        if (error) throw error;

        // Return to the homepage
        showPage("home");

        console.log("VEYORA: Successfully logged out.");

    } catch (error) {
        console.error("Logout failed:", error);
        alert("Unable to log out: " + error.message);
    }
}

// Citizen logout button
document.getElementById("citizen-logout")
    ?.addEventListener("click", handleVeyoraLogout);

// Admin logout button
document.getElementById("admin-logout")
    ?.addEventListener("click", handleVeyoraLogout);

// VEYORA: Send password recovery email

document.getElementById("forgot-password-link")
    ?.addEventListener("click", async function (event) {

        event.preventDefault();

        const email = document.getElementById("login-email")
            .value.trim();

        if (!email) {
            alert("Please enter your registered email address first.");
            return;
        }

        try {
            const { error } = await supabaseClient.auth
                .resetPasswordForEmail(email, {
                    redirectTo:
                        window.location.origin +
                        window.location.pathname +
                        "#reset-password"
                });

            if (error) throw error;

            alert("Password recovery email sent! Please check your inbox.");

        } catch (error) {
            console.error("Password recovery error:", error);
            alert("Unable to send recovery email: " + error.message);
        }
    });

// VEYORA: Handle password recovery session

supabaseClient.auth.onAuthStateChange((event) => {
    if (event === "PASSWORD_RECOVERY") {
        showPage("reset-password");
    }
});

// VEYORA: Update forgotten password

document.getElementById("reset-password-form")
    ?.addEventListener("submit", async function (event) {

        event.preventDefault();

        const password =
            document.getElementById("new-password").value;

        const confirmPassword =
            document.getElementById("confirm-password").value;

        const message =
            document.getElementById("reset-password-message");

        if (password !== confirmPassword) {
            message.textContent = "Passwords do not match.";
            return;
        }

        try {
            message.textContent = "Updating password...";

            const { error } =
                await supabaseClient.auth.updateUser({
                    password: password
                });

            if (error) throw error;

            await supabaseClient.auth.signOut();

            message.textContent =
                "Password updated successfully! Please log in.";

            document.getElementById("login-message").textContent =
                "Your password has been updated. Log in with your new password.";

            showPage("login");

        } catch (error) {
            console.error("Password reset error:", error);
            message.textContent = error.message;
        }
    });





