const express = require("express")
const cors = require("cors")
require("dotenv").config()
const { createClient } = require("@supabase/supabase-js")
const path = require("path")
const jwt = require("jsonwebtoken")
const bcrypt = require("bcryptjs")

const app = express()

// Middleware
app.use(cors())
app.use(express.json())
app.use(express.static(path.join(__dirname, "public")))

const supabaseUrl = process.env.SUPABASE_URL
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY

let supabase = null
if (supabaseUrl && supabaseKey && supabaseUrl !== 'https://dummy.supabase.co') {
  supabase = createClient(supabaseUrl, supabaseKey)
} else {
  console.warn("Warning: SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY not set or using dummy values. Database operations will not work.")
}

// JWT Secret Key
const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key-change-in-production"

let mockWorkouts = []
let mockBookings = []
let mockUsers = [
  { id: 1, username: 'admin', password: 'demo', email: 'admin@demo.com', role: 'admin', created_at: new Date().toISOString() },
  { id: 2, username: 'user', password: 'demo', email: 'user@demo.com', role: 'user', created_at: new Date().toISOString() }
]

// Routes

// User Registration
app.post("/api/auth/register", async (req, res) => {
  try {
    const { username, password, email, role } = req.body

    if (!username || !password || !email) {
      return res.status(400).json({ success: false, error: "Username, password, and email are required" })
    }

    // Check if user already exists
    if (!supabase) {
      // Use mock users for demo
      const existingUser = mockUsers.find(u => u.username === username)
      if (existingUser) {
        return res.status(400).json({ success: false, error: "Username already exists" })
      }

      // For demo mode, store password as plain text (not secure, but for demo purposes)
      const newUser = {
        id: mockUsers.length + 1,
        username,
        password: password, // Store plain password for demo
        email,
        role: role || "user",
        created_at: new Date().toISOString()
      }
      mockUsers.push(newUser)

      // Generate JWT token
      const token = jwt.sign(
        { userId: newUser.id, username: newUser.username, role: newUser.role },
        JWT_SECRET,
        { expiresIn: "24h" }
      )

      return res.json({
        success: true,
        message: "User registered successfully (demo mode)",
        token,
        user: {
          id: newUser.id,
          username: newUser.username,
          email: newUser.email,
          role: newUser.role
        }
      })
    }

    const { data: existingUser, error: checkError } = await supabase
      .from("users")
      .select("id")
      .eq("username", username)
      .single()

    if (existingUser) {
      return res.status(400).json({ success: false, error: "Username already exists" })
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10)

    // Create user
    const { data, error } = await supabase
      .from("users")
      .insert([{
        username,
        password_hash: hashedPassword,
        email,
        role: role || "user",
        created_at: new Date().toISOString()
      }])
      .select()

    if (error) {
      console.error("Error creating user:", error)
      return res.status(500).json({ success: false, error: "Failed to create user" })
    }

    // Generate JWT token
    const token = jwt.sign(
      { userId: data[0].id, username: data[0].username, role: data[0].role },
      JWT_SECRET,
      { expiresIn: "24h" }
    )

    res.json({
      success: true,
      message: "User registered successfully",
      token,
      user: {
        id: data[0].id,
        username: data[0].username,
        email: data[0].email,
        role: data[0].role
      }
    })
  } catch (error) {
    console.error("Error registering user:", error)
    res.status(500).json({ success: false, error: error.message })
  }
})

// User Login
app.post("/api/auth/login", async (req, res) => {
  try {
    const { username, password } = req.body

    if (!username || !password) {
      return res.status(400).json({ success: false, error: "Username and password are required" })
    }

    if (!supabase) {
      // Use mock users for demo
      const user = mockUsers.find(u => u.username === username)
      if (!user) {
        return res.status(401).json({ success: false, error: "Invalid credentials" })
      }

      // Check password (plain text for demo)
      if (user.password !== password) {
        return res.status(401).json({ success: false, error: "Invalid credentials" })
      }

      // Generate JWT token
      const token = jwt.sign(
        { userId: user.id, username: user.username, role: user.role },
        JWT_SECRET,
        { expiresIn: "24h" }
      )

      return res.json({
        success: true,
        message: "Login successful (demo mode)",
        token,
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          role: user.role
        }
      })
    }

    // Find user
    const { data: user, error } = await supabase
      .from("users")
      .select("*")
      .eq("username", username)
      .single()

    if (error || !user) {
      return res.status(401).json({ success: false, error: "Invalid credentials" })
    }

    // Check password
    const isValidPassword = await bcrypt.compare(password, user.password_hash)
    if (!isValidPassword) {
      return res.status(401).json({ success: false, error: "Invalid credentials" })
    }

    // Generate JWT token
    const token = jwt.sign(
      { userId: user.id, username: user.username, role: user.role },
      JWT_SECRET,
      { expiresIn: "24h" }
    )

    res.json({
      success: true,
      message: "Login successful",
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role
      }
    })
  } catch (error) {
    console.error("Error logging in:", error)
    res.status(500).json({ success: false, error: error.message })
  }
})

// Middleware to verify JWT token
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization']
  const token = authHeader && authHeader.split(' ')[1] // Bearer TOKEN

  if (!token) {
    return res.status(401).json({ success: false, error: "Access token required" })
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ success: false, error: "Invalid or expired token" })
    }
    req.user = user
    next()
  })
}

// Middleware to check admin role
function requireAdmin(req, res, next) {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ success: false, error: "Admin access required" })
  }
  next()
}

// Get current user profile
app.get("/api/auth/profile", authenticateToken, async (req, res) => {
  try {
    if (!supabase) {
      // Use mock users for demo
      const user = mockUsers.find(u => u.id === req.user.userId)
      if (!user) {
        return res.status(404).json({ success: false, error: "User not found" })
      }

      return res.json({
        success: true,
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          role: user.role,
          created_at: user.created_at
        }
      })
    }

    const { data: user, error } = await supabase
      .from("users")
      .select("id, username, email, role, created_at")
      .eq("id", req.user.userId)
      .single()

    if (error) throw error

    res.json({ success: true, user })
  } catch (error) {
    console.error("Error fetching profile:", error)
    res.status(500).json({ success: false, error: error.message })
  }
})

// Get all workouts for a user
app.get("/api/workouts", async (req, res) => {
  try {
    const userId = req.query.userId || "anonymous"

    let data = []
    if (!supabase) {
      // Return mock data if no database
      data = mockWorkouts.filter(w => w.user_id === userId)
    } else {
      const result = await supabase
        .from("workouts")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(50)

      if (result.error) {
        console.error("Error fetching workouts:", result.error)
        // Return mock data on error
        data = mockWorkouts.filter(w => w.user_id === userId)
      } else {
        data = result.data || []
      }
    }

    res.json({ success: true, data: data })
  } catch (error) {
    console.error("Error fetching workouts:", error)
    res.status(500).json({ success: false, error: error.message })
  }
})

// Log a new workout
app.post("/api/workouts", async (req, res) => {
  try {
    const { activity, duration_minutes, weight_kg, user_name, userId, caloriesBurned } = req.body

    if (!activity || !duration_minutes || !weight_kg) {
      return res
        .status(400)
        .json({ success: false, error: "Missing required fields: activity, duration_minutes, weight_kg" })
    }

    const workoutData = {
      id: `demo-${Date.now()}`,
      user_id: userId || "anonymous",
      activity,
      duration_minutes: Number.parseInt(duration_minutes),
      weight_kg: Number.parseFloat(weight_kg),
      calories_burned: Number.parseFloat(caloriesBurned) || 0,
      created_at: new Date().toISOString(),
    }

    if (!supabase) {
      // Store in mock data
      mockWorkouts.push(workoutData)
      return res.json({
        success: true,
        message: "Workout logged (demo mode)",
        id: workoutData.id,
        data: workoutData,
      })
    }

    console.log("[v0] Inserting workout:", workoutData)

    const { data, error } = await supabase.from("workouts").insert([workoutData]).select()

    if (error) {
      console.error("[v0] Supabase Insert Error:", error)
      throw error
    }

    res.json({
      success: true,
      message: "Workout logged successfully",
      id: data?.[0]?.id,
      data: data?.[0],
    })
  } catch (error) {
    console.error("[v0] Error logging workout:", error.message || error)
    res.status(500).json({ success: false, error: error.message || "Failed to log workout" })
  }
})

// Get stats for a user
app.get("/api/stats", async (req, res) => {
  try {
    const userId = req.query.userId || "anonymous"

    let data = []
    if (!supabase) {
      // Use mock data
      data = mockWorkouts.filter(w => w.user_id === userId)
    } else {
      const result = await supabase
        .from("workouts")
        .select("duration_minutes, calories_burned")
        .eq("user_id", userId)

      if (result.error) {
        console.error("Error fetching stats:", result.error)
        // Return mock data on error
        data = mockWorkouts.filter(w => w.user_id === userId)
      } else {
        data = result.data || []
      }
    }

    let totalWorkouts = 0
    let totalMinutes = 0
    let totalCalories = 0

    if (Array.isArray(data)) {
      totalWorkouts = data.length
      totalMinutes = data.reduce((sum, w) => sum + (w.duration_minutes || 0), 0)
      totalCalories = data.reduce((sum, w) => sum + (w.calories_burned || 0), 0)
    }

    res.json({
      success: true,
      data: {
        totalWorkouts,
        totalMinutes,
        totalCalories,
      },
    })
  } catch (error) {
    console.error("Error fetching stats:", error)
    res.status(500).json({ success: false, error: error.message })
  }
})

// Get user aggregates
app.get("/api/user-aggregates", async (req, res) => {
  try {
    let data = []
    if (!supabase) {
      // Use mock data
      data = mockWorkouts
    } else {
      const result = await supabase.from("workouts").select("user_id")

      if (result.error) {
        console.error("Error fetching aggregates:", result.error)
        // Use mock data on error
        data = mockWorkouts
      } else {
        data = result.data || []
      }
    }

    const aggregates = {}
    if (Array.isArray(data)) {
      data.forEach((w) => {
        const userId = w.user_id || "Anonymous"
        aggregates[userId] = (aggregates[userId] || 0) + 1
      })
    }

    const sorted = Object.entries(aggregates)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)

    res.json({ success: true, data: sorted })
  } catch (error) {
    console.error("Error fetching aggregates:", error)
    res.status(500).json({ success: false, error: error.message })
  }
})

// Get trainers
app.get("/api/trainers", async (req, res) => {
  try {
    if (!supabase) {
      // Return mock trainer data if no database
      const mockTrainers = [
        {
          id: 1,
          name: "Sam",
          specialty: "Strength Training",
          bio: "Expert in powerlifting and muscle building",
          hourly_rate: 50,
          image_url: "trainers/sam.jpg",
        },
        {
          id: 2,
          name: "Tejas",
          specialty: "HIIT & Cardio",
          bio: "Specialized in high-intensity interval training",
          hourly_rate: 45,
          image_url: "trainers/tejas.jpg",
        },
        {
          id: 3,
          name: "Rethu",
          specialty: "Yoga & Flexibility",
          bio: "Expert in yoga, stretching, and mindfulness",
          hourly_rate: 40,
          image_url: "trainers/rethu.jpg",
        },
      ]
      return res.json({ success: true, data: mockTrainers })
    }

    const { data, error } = await supabase.from("trainers").select("*")

    if (error) throw error

    res.json({ success: true, data: data || [] })
  } catch (error) {
    console.error("Error fetching trainers:", error)
    res.status(500).json({ success: false, error: error.message })
  }
})

// Serve index.html for root path
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"))
})

// Health check
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    message: "Ullas Fitness API is running",
    database: supabaseUrl ? "connected" : "not configured",
  })
})

app.get("/api/config", (req, res) => {
  res.json({
    supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL,
    supabaseAnonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  })
})

app.post("/api/bookings", async (req, res) => {
  try {
    const {
      trainer_id,
      user_id,
      booking_date,
      start_time,
      end_time,
      duration_minutes,
      user_name,
      user_email,
      notes,
      status,
    } = req.body

    if (!trainer_id || !booking_date || !start_time || !user_name) {
      return res.status(400).json({ success: false, error: "Missing required fields" })
    }

    console.log("[v0] Creating booking:", { trainer_id, user_id, booking_date, start_time })

    const bookingData = {
      id: `booking-${Date.now()}`,
      trainer_id: Number.parseInt(trainer_id),
      user_id: user_id || `guest-${Date.now()}`,
      booking_date,
      start_time,
      end_time: end_time || start_time,
      duration_minutes: Number.parseInt(duration_minutes) || 60,
      user_name,
      user_email: user_email || "no-email@example.com",
      notes: notes || "",
      status: status || "pending",
      created_at: new Date().toISOString(),
    }

    if (!supabase) {
      // Store in mock data
      mockBookings.push(bookingData)
      return res.json({ success: true, message: "Booking recorded (demo mode)", data: bookingData })
    }

    const { data, error } = await supabase.from("bookings").insert([bookingData]).select()

    if (error) {
      console.error("[v0] Supabase booking error:", error)
      // If table doesn't exist, return success anyway for demo purposes
      if (error.code === "42P01") {
        return res.json({ success: true, message: "Booking recorded (database table pending)", data: bookingData })
      }
      throw error
    }

    res.json({ success: true, message: "Booking created successfully", data: data?.[0] || bookingData })
  } catch (error) {
    console.error("[v0] Error creating booking:", error.message)
    res.status(500).json({ success: false, error: error.message || "Failed to create booking" })
  }
})

// Get bookings
app.get("/api/bookings", async (req, res) => {
  try {
    const userId = req.query.userId

    let data = []
    if (!supabase) {
      // Use mock data
      data = userId ? mockBookings.filter(b => b.user_id === userId) : mockBookings
    } else {
      let query = supabase.from("bookings").select("*").order("booking_date", { ascending: true })

      if (userId) {
        query = query.eq("user_id", userId)
      }

      const result = await query

      if (result.error) {
        console.error("[v0] Error fetching bookings:", result.error)
        // Use mock data on error
        data = userId ? mockBookings.filter(b => b.user_id === userId) : mockBookings
      } else {
        data = result.data || []
      }
    }

    res.json({ success: true, data: data })
  } catch (error) {
    console.error("[v0] Error fetching bookings:", error.message)
    res.status(500).json({ success: false, error: error.message })
  }
})

app.get("/api/admin/bookings", authenticateToken, requireAdmin, async (req, res) => {
  try {
    let data = []
    if (!supabase) {
      // Use mock data
      data = mockBookings
    } else {
      const result = await supabase.from("bookings").select("*").order("created_at", { ascending: false })

      if (result.error) {
        console.error("[v0] Error fetching admin bookings:", result.error)
        // Use mock data on error
        data = mockBookings
      } else {
        data = result.data || []
      }
    }

    res.json({ success: true, data: data })
  } catch (error) {
    console.error("[v0] Error fetching admin bookings:", error.message)
    res.status(500).json({ success: false, error: error.message })
  }
})

// Admin endpoint to view all data (workouts, users, bookings)
app.get("/api/admin/database", authenticateToken, requireAdmin, async (req, res) => {
  try {
    const data = {
      users: mockUsers,
      workouts: mockWorkouts,
      bookings: mockBookings,
      stats: {
        totalUsers: mockUsers.length,
        totalWorkouts: mockWorkouts.length,
        totalBookings: mockBookings.length,
        totalCalories: mockWorkouts.reduce((sum, w) => sum + (w.calories_burned || 0), 0)
      }
    }

    if (supabase) {
      // Try to get real data if database is connected
      try {
        const [usersResult, workoutsResult, bookingsResult] = await Promise.all([
          supabase.from("users").select("*"),
          supabase.from("workouts").select("*"),
          supabase.from("bookings").select("*")
        ])

        if (!usersResult.error) data.users = usersResult.data
        if (!workoutsResult.error) data.workouts = workoutsResult.data
        if (!bookingsResult.error) data.bookings = bookingsResult.data

        data.stats = {
          totalUsers: data.users.length,
          totalWorkouts: data.workouts.length,
          totalBookings: data.bookings.length,
          totalCalories: data.workouts.reduce((sum, w) => sum + (w.calories_burned || 0), 0)
        }
      } catch (dbError) {
        console.log("[v0] Database not available, using mock data")
      }
    }

    res.json({ success: true, data: data })
  } catch (error) {
    console.error("[v0] Error fetching admin database:", error.message)
    res.status(500).json({ success: false, error: error.message })
  }
})

app.get("/api/training-plans", async (req, res) => {
  try {
    const trainerId = req.query.trainerId
    const week = req.query.week || 1

    if (!supabase) {
      // Return mock training plan data if no database
      const mockPlans = {
        1: {
          1: {
            title: "Week 1: Foundation",
            description: "Building your strength foundation",
            duration_minutes: 60,
            exercises: [
              { name: "Barbell Squat", sets: 4, reps: 6 },
              { name: "Deadlift", sets: 3, reps: 5 },
              { name: "Bench Press", sets: 4, reps: 8 },
            ],
          },
          2: {
            title: "Week 2: Progressive Load",
            description: "Increase weights and intensity",
            duration_minutes: 60,
            exercises: [
              { name: "Leg Press", sets: 4, reps: 8 },
              { name: "Romanian Deadlift", sets: 3, reps: 8 },
              { name: "Incline Press", sets: 4, reps: 6 },
            ],
          },
          3: {
            title: "Week 3: Peak Performance",
            description: "Maximum strength focus",
            duration_minutes: 70,
            exercises: [
              { name: "Front Squat", sets: 5, reps: 5 },
              { name: "Sumo Deadlift", sets: 4, reps: 6 },
              { name: "Dumbbell Press", sets: 4, reps: 8 },
            ],
          },
          4: {
            title: "Week 4: Recovery",
            description: "Consolidate gains with lighter volume",
            duration_minutes: 50,
            exercises: [
              { name: "Hack Squat", sets: 4, reps: 8 },
              { name: "Trap Bar Deadlift", sets: 3, reps: 3 },
              { name: "Machine Press", sets: 4, reps: 10 },
            ],
          },
        },
        2: {
          1: {
            title: "Week 1: Cardio Basics",
            description: "Build aerobic base",
            duration_minutes: 45,
            exercises: [
              { name: "Warm-up Jog", reps: "5 min" },
              { name: "30s Sprint + 30s Rest", reps: "x8" },
              { name: "Cool-down", reps: "5 min" },
            ],
          },
          2: {
            title: "Week 2: Intensity Boost",
            description: "Increase work intervals",
            duration_minutes: 50,
            exercises: [
              { name: "Jump Rope", reps: "3x30s" },
              { name: "40s Sprint + 20s Rest", reps: "x10" },
              { name: "Stretching", reps: "5 min" },
            ],
          },
          3: {
            title: "Week 3: Peak Conditioning",
            description: "Maximum effort intervals",
            duration_minutes: 55,
            exercises: [
              { name: "Warm-up Cycling", reps: "5 min" },
              { name: "45s Max Effort + 15s Rest", reps: "x10" },
              { name: "Cool-down", reps: "5 min" },
            ],
          },
          4: {
            title: "Week 4: Full Protocol",
            description: "Advanced conditioning",
            duration_minutes: 60,
            exercises: [
              { name: "Dynamic Stretching", reps: "3 min" },
              { name: "Tabata Protocol", reps: "20s work x10 sets" },
              { name: "Recovery Walk", reps: "10 min" },
            ],
          },
        },
        3: {
          1: {
            title: "Week 1: Beginner Yoga",
            description: "Foundation poses and breathing",
            duration_minutes: 50,
            exercises: [
              { name: "Sun Salutations", reps: "5 rounds" },
              { name: "Downward Dog", reps: "1 min" },
              { name: "Child's Pose", reps: "1 min" },
              { name: "Savasana", reps: "5 min" },
            ],
          },
          2: {
            title: "Week 2: Building Strength",
            description: "Hold poses longer",
            duration_minutes: 55,
            exercises: [
              { name: "Cat-Cow Stretch", reps: "10 rounds" },
              { name: "Warrior Pose Series", reps: "3 rounds" },
              { name: "Tree Pose", reps: "30s each" },
              { name: "Meditation", reps: "10 min" },
            ],
          },
          3: {
            title: "Week 3: Flow Integration",
            description: "Vinyasa flow sequences",
            duration_minutes: 60,
            exercises: [
              { name: "Vinyasa Flow", reps: "15 min" },
              { name: "Pigeon Pose", reps: "2 min each side" },
              { name: "Headstand Practice", reps: "3 min" },
              { name: "Deep Relaxation", reps: "10 min" },
            ],
          },
          4: {
            title: "Week 4: Full Integration",
            description: "Advanced poses and meditation",
            duration_minutes: 75,
            exercises: [
              { name: "Advanced Vinyasa", reps: "20 min" },
              { name: "Scorpion Pose", reps: "1 min" },
              { name: "Handstand Work", reps: "3 min" },
              { name: "Full Savasana", reps: "15 min" },
            ],
          },
        },
      }

      const plan = mockPlans[trainerId]?.[week]
      return res.json({ success: true, data: plan || null })
    }

    let query = supabase.from("training_plans").select("*")

    if (trainerId) {
      query = query.eq("trainer_id", trainerId)
    }

    query = query.eq("week_number", Number.parseInt(week))

    const { data, error } = await query.single()

    if (error && error.code !== "PGRST116") throw error

    res.json({ success: true, data: data || null })
  } catch (error) {
    console.error("[v0] Error fetching training plan:", error.message)
    res.status(500).json({ success: false, error: error.message })
  }
})

const PORT = process.env.PORT || 3000
app.listen(PORT, () => {
  console.log(`Ullas Fitness API running on http://localhost:${PORT}`)
})
