# 📘 copilot.md — AIMS Autonomous Inventory Management System

## 🧠 Project Summary
AIMS is an **AI-powered Autonomous Inventory Management System** designed to transform standard retail shelves into a **self-managing inventory ecosystem** using computer vision, multi-agent AI, and an event-driven backend.

It comprises four modular components:
- **Vision Core (OpenCV)** — Detects stock changes on shelves.
- **Analytics Engine (PyTorch/Transformers)** — Predicts demand and optimizes stock levels.
- **Procurement Agent (LangChain + AutoGen)** — Automates reordering and purchase order generation.
- **Command Dashboard (Next.js)** — Provides a human-in-the-loop control interface.

---

## ⚙️ Phase 1 — Core Architecture & Setup

### 🎯 Objective
Establish the foundational backend architecture, database schema, and API contracts to connect all modules.

### 🧩 Key Tasks
1. **Setup Repository Structure**
   ```
   /backend
   /frontend
   /vision-core
   /analytics-engine
   /procurement-agent
   /docs
   ```

2. **Initialize Backend**
   - Create a `FastAPI` app for Vision → Backend → Agent communication.
   - Add a `Flask` microservice for dashboard APIs and approvals.
   - Define OpenAPI schema for endpoints:
     - `/api/detect` → Vision updates
     - `/api/forecast` → Analytics trigger
     - `/api/order` → Procurement trigger
     - `/api/alerts` → Dashboard alerts

3. **Database (PostgreSQL)**
   - Tables: `inventory`, `transactions`, `alerts`, `purchase_orders`, `state_logs`
   - Use JSONB fields for state and PO drafts.

4. **LangGraph Integration**
   - Scaffold a state machine handling transitions:
     ```
     Monitoring → ChangeDetected → CrossReferencing → 
     (AnomalyFlagged | ThresholdChecking) → Forecasting → 
     DemandPredicted → OrderGenerating → StagedForApproval
     ```

### 📦 Deliverables
- `backend/main.py` (FastAPI)
- `backend/state_graph.py` (LangGraph state machine)
- `backend/models.py` (SQLAlchemy/PostgreSQL)
- `docs/api_contract.yaml`

---

## 🧮 Phase 2 — Vision Core & Analytics Engine

### 🎯 Objective
Develop real-time shelf monitoring and intelligent forecasting.

### 🧩 Vision Core (OpenCV)
- Capture images, detect count changes.
- Compare against last-known state; trigger API only on change.
- Simulate shelf data for one SKU in MVP.

### 🧩 Analytics Engine (PyTorch + Transformers)
- Build demand forecasting pipeline using historical data.
- Predict reorder quantity when count < threshold.
- Use LangChain tools for database querying.

### 🧠 Copilot Hints
```python
# Vision Core: detect shelf item changes
# Compare new_frame and previous_frame using OpenCV contour or template matching
# When count changes, POST to /api/detect
```

```python
# Analytics Engine: transformer-based demand forecasting
# Input: sales history, events, promotions
# Output: recommended order quantity
```

### 📦 Deliverables
- `vision-core/detect.py`
- `analytics-engine/forecast.py`
- `backend/routes/vision.py`
- `backend/routes/analytics.py`
- Unit tests for detection → forecast pipeline

---

## 🤖 Phase 3 — Procurement Agent & Cognitive Backend

### 🎯 Objective
Enable agent collaboration for autonomous order generation.

### 🧩 Procurement Agent
- Implement using **LangChain**, **AutoGen**.
- Define agent roles:
  - **Analytics Agent** → Predict demand
  - **Procurement Agent** → Create and draft purchase orders
- Add LangChain tools:
  - `get_supplier_pricing()`
  - `create_po_draft()`

### 🧩 LangGraph Orchestration
- Connect agent workflow within LangGraph state transitions.
- Handle handoff between agents (Forecast → Generate Order).

### 🧠 Copilot Hints
```python
# Use AutoGen to define two agents collaborating:
# 1. AnalyticsAgent -> forecasts demand
# 2. ProcurementAgent -> generates PO and sends to dashboard
```

### 📦 Deliverables
- `procurement-agent/agent.py`
- `backend/agents/workflow.py`
- `backend/routes/order.py`
- Example output: `purchase_order_001.json`

---

## 💻 Phase 4 — Command Dashboard & Integration Testing

### 🎯 Objective
Deliver a functional frontend interface and run full end-to-end (E2E) tests.

### 🧩 Frontend (Next.js)
- Real-time manager dashboard with:
  - **Approval Queue** for generated POs
  - **Anomaly Alerts** (via WebSockets)
  - **Inventory Overview** with live counts
- Integrate APIs: `/api/orders`, `/api/alerts`, `/api/health`

### 🧩 Testing & CI/CD
- Use Jest + Supertest for integration.
- Create minimal E2E test:
  - Vision detects change → Backend verifies sale → PO generated → Dashboard approval.
- Setup GitHub Actions workflow.

### 🧠 Copilot Hints
```tsx
// Next.js Dashboard Components
// - components/AlertPanel.tsx
// - components/POQueue.tsx
// - hooks/useRealtimeUpdates.ts
// Use socket.io-client or WebSocket for live alerts
```

### 📦 Deliverables
- `frontend/pages/index.tsx` (Dashboard)
- `frontend/components/Alerts.tsx`
- `frontend/components/POApproval.tsx`
- `tests/integration/fullflow.test.js`
- `github/workflows/ci.yml`

---

## ✅ Final Deliverable Summary

| Phase | Focus | Deliverables |
|-------|--------|--------------|
| 1 | Backend setup & state graph | FastAPI, Flask, PostgreSQL schema |
| 2 | Vision + Analytics | OpenCV detection + Forecast pipeline |
| 3 | AI agents & orchestration | LangChain + AutoGen workflow |
| 4 | Frontend + Testing | Next.js dashboard + CI/CD tests |

---
