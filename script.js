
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



