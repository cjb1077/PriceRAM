# Workstation Component Tracker — Diagrams

Flow, state, resource, sequence, and architecture diagrams for the full app.

---

## Flow Diagrams

### 1. User Authentication Flow

```mermaid
flowchart TD
    A([App Load]) --> B{Session token\nin localStorage?}
    B -->|Yes| C[Restore Parse Session]
    C --> D{Session valid?}
    D -->|Yes| E[Dashboard - Authenticated]
    D -->|No| F[Clear token]
    F --> G[Auth Page]
    B -->|No| G
    G --> H{User action}
    H -->|Login| I[Parse.User.logIn]
    H -->|Register| J[Parse.User.signUp]
    I --> K{Success?}
    J --> K
    K -->|Yes| E
    K -->|No| L[Display error message]
    L --> G
    E --> M[User clicks Logout]
    M --> N[Parse.User.logOut]
    N --> G
```

---

### 2. User Browse and Watchlist Flow

```mermaid
flowchart TD
    A([Dashboard]) --> B[Select Category Filter]
    B --> C[Category Page]
    A --> D[Click Top Mover card]
    C --> E[Click Component card]
    D --> E
    E --> F[Component Detail Page]
    F --> G[View price history chart]
    F --> H[Change date range selector]
    H --> I[Reload getPriceHistory]
    I --> F
    F --> J{User logged in?}
    J -->|No| K[WatchlistButton disabled\nshows Login prompt on hover]
    J -->|Yes| L{In watchlist already?}
    K --> M[Click redirects to Auth Page]
    M --> L
    L -->|No| N[Click Add to Watchlist]
    L -->|Yes| O[Click Remove from Watchlist]
    N --> P[Create Watchlist record in Parse]
    O --> Q[Delete Watchlist record in Parse]
    P --> R[Watchlist Page - shows saved items]
    Q --> R
```

---

### 3. Price Ingestion Flow — Mock v1

```mermaid
flowchart TD
    A([Back4App Cron - Daily 02:00 UTC]) --> B[Trigger fetchPricesMock job]
    B --> C[Query all Component records]
    C --> D[For each Component]
    D --> E[Fetch latest PriceSnapshot for component]
    E --> F{Snapshot exists?}
    F -->|Yes| G[Apply 3pct random drift\nto newPrice and usedPrice]
    F -->|No| H[Use seeded base prices]
    G --> I[Create new PriceSnapshot\nsource: mock - date: now]
    H --> I
    I --> J[Parse.Object.save to DB]
    J --> K{More components?}
    K -->|Yes| D
    K -->|No| L([Job complete - log success])
```

---

### 4. Price Ingestion Flow — eBay v2

```mermaid
flowchart TD
    A([Back4App Cron - Daily 02:00 UTC]) --> B[Trigger fetchEbayPrices job]
    B --> C[Read EBAY_CLIENT_ID and\nEBAY_CLIENT_SECRET from config]
    C --> D[POST oauth2/token\nClient Credentials Grant]
    D --> E{Token received?}
    E -->|No| F([Log auth error - abort job])
    E -->|Yes| G[Query all Components with ebaySearchQuery]
    G --> H[For each Component]
    H --> I[Search eBay Browse API\nfilter: NEW listings - limit 20]
    I --> J[Average prices = newPrice\nnewCount = listings returned]
    H --> K[Search eBay Browse API\nfilter: USED listings - limit 20]
    K --> L[Average prices = usedPrice\nusedCount = listings returned]
    J --> M[Create PriceSnapshot\nsource: ebay - date: now]
    L --> M
    M --> N[Parse.Object.save to DB]
    N --> O{More components?}
    O -->|Yes| H
    O -->|No| P([Job complete - log success])
```

---

### 5. Cloud Function Request Flow

```mermaid
flowchart LR
    A[React Frontend] -->|Parse SDK call| B[Parse REST API\nBack4App]
    B --> C{Cloud Function}
    C -->|getComponents| D[Query Component class\nfilter by category or search]
    C -->|getPriceHistory| E[Query PriceSnapshot\nwhere component equals id\norder by date desc]
    C -->|getLatestPrices| F[Batch query PriceSnapshot\nlatest per componentId]
    C -->|seedDatabase| G{Master key\npresent?}
    G -->|Yes| H[Insert 30 components\nplus 90 days snapshots each]
    G -->|No| I[Return 403 Unauthorized]
    D --> J[Return JSON array]
    E --> J
    F --> J
    H --> J
    J --> A
```

---

## State Diagrams

### 6. App Authentication State Machine

```mermaid
stateDiagram-v2
    [*] --> Initializing : App mounts

    Initializing --> Authenticated : Valid session restored\nfrom localStorage
    Initializing --> Unauthenticated : No token or token expired

    Unauthenticated --> LoggingIn : Submit login form
    Unauthenticated --> Registering : Submit register form

    LoggingIn --> Authenticated : Parse.User.logIn success
    LoggingIn --> Unauthenticated : Wrong credentials or network error

    Registering --> Authenticated : Parse.User.signUp success
    Registering --> Unauthenticated : Email taken or validation error

    Authenticated --> Unauthenticated : User logs out
    Authenticated --> Unauthenticated : Session token expires

    note right of Authenticated
        currentUser set in AuthContext
        Watchlist features enabled
    end note
```

---

### 7. Component Detail Page State Machine

```mermaid
stateDiagram-v2
    [*] --> Idle

    Idle --> LoadingComponent : Route componentId changes

    LoadingComponent --> LoadingPriceHistory : Component data received
    LoadingComponent --> Error : Network or Parse error

    LoadingPriceHistory --> Loaded : Price history received
    LoadingPriceHistory --> Error : Network or Parse error

    Loaded --> LoadingPriceHistory : User changes date range
    Loaded --> WatchlistUpdating : User toggles watchlist star

    WatchlistUpdating --> Loaded : Save or delete success or fail

    Error --> LoadingComponent : User clicks Retry

    note right of Loaded
        Chart shows dual lines
        New price blue solid
        Used price amber dashed
    end note
```

---

### 8. Scheduled Price Job State Machine

```mermaid
stateDiagram-v2
    [*] --> Idle

    Idle --> Starting : Cron trigger fires

    Starting --> FetchingComponents : Job initializes

    FetchingComponents --> ProcessingBatch : Component list loaded from DB
    FetchingComponents --> Failed : Parse query error

    ProcessingBatch --> CallingExternalAPI : Component queued - eBay mode
    ProcessingBatch --> ComputingDrift : Component queued - mock mode

    CallingExternalAPI --> WritingSnapshot : eBay response received
    CallingExternalAPI --> Failed : HTTP error or timeout

    ComputingDrift --> WritingSnapshot : Drift applied

    WritingSnapshot --> ProcessingBatch : More components remain
    WritingSnapshot --> Idle : All components done

    Failed --> Idle : Error logged - await next run
```

---

### 9. Watchlist Item State Machine

```mermaid
stateDiagram-v2
    [*] --> NotWatched

    NotWatched --> AddingToWatchlist : User clicks Add
    AddingToWatchlist --> Watched : Watchlist.save success
    AddingToWatchlist --> NotWatched : Save failed - show toast

    Watched --> RemovingFromWatchlist : User clicks Remove
    RemovingFromWatchlist --> NotWatched : Watchlist.destroy success
    RemovingFromWatchlist --> Watched : Destroy failed - show toast

    Watched --> AlertSet : User sets price threshold
    AlertSet --> Watched : User clears threshold

    note right of AlertSet
        alertThreshold stored on Watchlist record
        Future: email alert when price drops below
    end note
```

---

## Resource Diagrams

### 10. System Architecture

```mermaid
graph TB
    subgraph CLIENT ["Client - Netlify CDN"]
        FE["React + Vite App\nTailwindCSS + shadcn/ui"]
        LS[("localStorage\nParse session token")]
        FE <--> LS
    end

    subgraph BACK4APP ["Back4App Platform"]
        PARSE["Parse Server\nREST API port 443"]
        CC["Cloud Code\nNode.js functions"]
        JOBS["Scheduled Jobs\ncron daily"]
        DB[("MongoDB\nParse Database")]
        PARSE --> CC
        PARSE --> DB
        CC --> DB
        JOBS --> CC
    end

    subgraph EXTERNAL ["External Services - v2"]
        EBAY["eBay Browse API\napi.ebay.com"]
        EAUTH["eBay OAuth\napi.ebay.com/identity"]
    end

    FE -->|"HTTPS - Parse SDK"| PARSE
    CC -->|"Client Credentials Grant"| EAUTH
    EAUTH -->|"Bearer token"| CC
    CC -->|"item_summary/search"| EBAY
    EBAY -->|"JSON listings"| CC
```

---

### 11. Database Entity Relationship Diagram

```mermaid
erDiagram
    USER {
        string objectId PK
        string username
        string email
        string passwordHash
        datetime createdAt
        datetime updatedAt
    }

    Component {
        string objectId PK
        string name
        string category
        object specs
        string imageUrl
        array tags
        object compatibility
        string ebaySearchQuery
        datetime createdAt
    }

    PriceSnapshot {
        string objectId PK
        string componentId FK
        datetime date
        number newPrice
        number usedPrice
        number newCount
        number usedCount
        string source
    }

    Watchlist {
        string objectId PK
        string userId FK
        string componentId FK
        number alertThreshold
        string condition
        datetime createdAt
    }

    USER        ||--o{ Watchlist     : "saves"
    Component   ||--o{ Watchlist     : "tracked in"
    Component   ||--o{ PriceSnapshot : "has history"
```

---

### 12. Frontend Component Tree

```mermaid
graph TD
    App --> AuthProvider
    AuthProvider --> Router

    Router --> Dashboard["Dashboard - route /"]
    Router --> CategoryPage["CategoryPage - route /category/type"]
    Router --> ComponentDetail["ComponentDetail - route /component/id"]
    Router --> WatchlistPage["WatchlistPage - route /watchlist"]
    Router --> AuthPage["AuthPage - route /auth"]

    Dashboard --> NavBar
    Dashboard --> CategoryFilter
    Dashboard --> TopMovers
    Dashboard --> PriceCardGrid
    PriceCardGrid --> PriceCard
    PriceCard --> Sparkline

    CategoryPage --> NavBar
    CategoryPage --> SortableTable
    SortableTable --> PriceCard

    ComponentDetail --> NavBar
    ComponentDetail --> PriceChart["PriceChart\nRecharts ComposedChart"]
    ComponentDetail --> SpecTable
    ComponentDetail --> CompatibilityBadges
    ComponentDetail --> WatchlistButton

    WatchlistPage --> NavBar
    WatchlistPage --> WatchlistItem
    WatchlistItem --> PriceCard
    WatchlistItem --> WatchlistButton

    AuthPage --> LoginForm
    AuthPage --> RegisterForm
```

---

### 13. Frontend Data Flow

```mermaid
flowchart TD
    subgraph Context ["React Context"]
        AC["AuthContext\ncurrentUser, login, logout, register"]
        QC["QueryCache\nReact Query"]
    end

    subgraph ParseCalls ["Parse SDK Calls"]
        GC["getComponents\ncategory, search"]
        GP["getPriceHistory\ncomponentId, days"]
        GL["getLatestPrices\ncomponentIds array"]
        WL["Watchlist CRUD\nParse.Object ops"]
    end

    subgraph Pages ["UI Pages"]
        DB[Dashboard]
        CAT[CategoryPage]
        DET[ComponentDetail]
        WATCH[WatchlistPage]
    end

    DB -->|"category filter"| GL
    GL -->|"cached prices"| QC
    QC -->|"price cards and sparklines"| DB

    CAT -->|"category param"| GC
    GC -->|"component list"| QC
    QC -->|"sortable table rows"| CAT

    DET -->|"componentId"| GP
    GP -->|"snapshot array"| QC
    QC -->|"Recharts data prop"| DET

    AC -->|"currentUser"| WATCH
    WATCH -->|"userId"| WL
    WL -->|"watchlist items"| WATCH
```

---

## Sequence Diagrams

### 14. eBay OAuth + Price Fetch Sequence

```mermaid
sequenceDiagram
    participant CRON as Back4App Cron
    participant CC as Cloud Code
    participant DB as Parse DB
    participant EAUTH as eBay OAuth
    participant EBROWSE as eBay Browse API

    CRON->>CC: trigger fetchEbayPrices daily
    CC->>DB: Component.find all
    DB-->>CC: 30 Component records

    CC->>EAUTH: POST /oauth2/token - client_credentials grant
    EAUTH-->>CC: access_token expires_in 7200

    loop for each Component
        CC->>EBROWSE: GET item_summary/search - filter NEW - limit 20
        EBROWSE-->>CC: itemSummaries with price values
        CC->>EBROWSE: GET item_summary/search - filter USED - limit 20
        EBROWSE-->>CC: itemSummaries with price values
        CC->>CC: average new prices and used prices
        CC->>DB: PriceSnapshot.save source ebay
        DB-->>CC: saved ok
    end

    CC-->>CRON: Job complete - 30 snapshots written
```

---

### 15. Dashboard Page Load Sequence

```mermaid
sequenceDiagram
    participant U as User Browser
    participant FE as React App
    participant PS as Parse Server
    participant DB as MongoDB

    U->>FE: Initial page load
    FE->>FE: AuthProvider checks localStorage for session token
    FE->>PS: GET /parse/users/me - validate session
    PS->>DB: lookup Session record
    DB-->>PS: session found or not
    PS-->>FE: user object or 403

    FE->>PS: POST /parse/functions/getLatestPrices
    PS->>DB: query PriceSnapshot latest per component
    DB-->>PS: 30 PriceSnapshot records
    PS-->>FE: result array with newPrice usedPrice change7d

    FE->>FE: Render PriceCards with sparklines

    U->>FE: Click category filter GPU Nvidia
    FE->>PS: POST /parse/functions/getComponents - category gpu_nvidia
    PS->>DB: query Component where category equals gpu_nvidia
    DB-->>PS: 5 Component records
    PS-->>FE: result array of Components
    FE->>FE: Re-render filtered PriceCardGrid
```

---

### 16. Component Detail + Watchlist Toggle Sequence

```mermaid
sequenceDiagram
    participant U as User
    participant FE as React App
    participant PS as Parse Server
    participant DB as MongoDB

    U->>FE: Navigate to component detail page
    FE->>PS: POST /parse/functions/getComponents - objectId
    PS->>DB: Component.get by id
    DB-->>PS: Component record
    PS-->>FE: name specs compatibility ebaySearchQuery

    FE->>PS: POST /parse/functions/getPriceHistory - 30 days
    PS->>DB: PriceSnapshot.find where component ordered by date
    DB-->>PS: 30 PriceSnapshot records
    PS-->>FE: result array with date newPrice usedPrice
    FE->>FE: Render Recharts ComposedChart

    U->>FE: Click Add to Watchlist star
    alt User not logged in
        FE->>U: Redirect to auth page
    else User logged in
        FE->>PS: POST /parse/classes/Watchlist - user component condition both
        PS->>DB: Watchlist.save
        DB-->>PS: saved ok with objectId
        PS-->>FE: Watchlist objectId
        FE->>FE: Update WatchlistButton to starred state
    end
```

---

## Additional Diagrams

### 17. CI/CD Deployment Pipeline

```mermaid
flowchart LR
    subgraph DEV ["Developer"]
        A["Code change\ngit commit"]
    end

    subgraph GITHUB ["GitHub"]
        B["Push to main branch"]
        C["Webhook fires"]
    end

    subgraph NETLIFY ["Netlify Build"]
        D["Pull repo"]
        E["npm install"]
        F["npm run build\nvite build"]
        G{Build OK?}
        H["Deploy to CDN\nLive at netlify.app URL"]
        I["Build failed\nNotify and rollback"]
    end

    subgraph BACK4APP ["Back4App Deploy"]
        J["Upload Cloud Code\nvia CLI or Dashboard"]
        K["Parse Server\nhot-reloads functions"]
        L["Run seedDatabase\nfirst deploy only"]
    end

    A --> B --> C --> D --> E --> F --> G
    G -->|Pass| H
    G -->|Fail| I
    J --> K --> L
```

---

### 18. Feature Mindmap

```mermaid
mindmap
  root((Workstation Tracker))
    Auth
      Register email and password
      Login and Logout
      Session persistence
      Protected routes
    Dashboard
      Category filter pills
      Top Movers widget
      Price cards per category
      7-day sparklines
      Price change badges
    Category Page
      Sortable table
      New vs Used columns
      Mini price chart per row
      Search within category
    Component Detail
      Full 90-day line chart
      New price line blue
      Used price line amber
      Date range selector
      Spec table
      Compatibility badges
      Watchlist toggle
    Watchlist
      Saved components list
      Current price snapshot
      Alert threshold setting
      Remove from list
    Backend Back4App
      Cloud Functions
        getComponents
        getPriceHistory
        getLatestPrices
        seedDatabase
      Scheduled Jobs
        Mock drift v1
        eBay fetch v2
      Data Models
        Component
        PriceSnapshot
        Watchlist
    eBay Integration v2
      OAuth client credentials
      Browse API NEW filter
      Browse API USED filter
      Daily price snapshots
```

---

### 19. Implementation Gantt

```mermaid
gantt
    title Workstation Tracker Build Timeline
    dateFormat YYYY-MM-DD

    section Phase 1 - Backend Data
        Back4App app and Parse keys        :p1a, 2026-06-23, 1d
        Define schema 3 classes            :p1b, after p1a, 1d
        Cloud Code functions               :p1c, after p1b, 2d
        Seed 30 components 90d history     :p1d, after p1c, 1d

    section Phase 2 - Frontend Scaffold
        Vite React Tailwind shadcn         :p2a, after p1d, 1d
        Parse SDK and Auth context         :p2b, after p2a, 1d
        React Router v6 routes             :p2c, after p2b, 1d

    section Phase 3 - Pages and Charts
        Dashboard and sparklines           :p3a, after p2c, 2d
        Category list page                 :p3b, after p3a, 1d
        Component detail Recharts          :p3c, after p3b, 2d
        Watchlist page                     :p3d, after p3c, 1d

    section Phase 4 - eBay API v2
        eBay OAuth token flow              :p4a, after p3d, 1d
        Browse API integration             :p4b, after p4a, 2d
        Replace mock job with real data    :p4c, after p4b, 1d

    section Phase 5 - Polish and Deploy
        netlify.toml and env vars          :p5a, after p4c, 1d
        Mobile responsive pass             :p5b, after p5a, 1d
        Skeletons and error boundaries     :p5c, after p5b, 1d
        Final deploy and smoke test        :p5d, after p5c, 1d
```
