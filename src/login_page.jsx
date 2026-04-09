import { useState, useEffect, useRef, useCallback } from "react";

// ══════════════════════════════════════════════════════════════
//  CONSTANTS & HELPERS
// ══════════════════════════════════════════════════════════════
const uid      = () => Math.random().toString(36).slice(2, 10);
const nowMs    = () => Date.now();
const dAgo     = (d) => Date.now() - 86400000 * d;
const fmtDate  = (d) => new Date(d).toLocaleDateString("en-IN", { day:"numeric", month:"short", year:"numeric" });
const fmtTime  = (d) => new Date(d).toLocaleTimeString("en-IN", { hour:"2-digit", minute:"2-digit" });
const wordCount= (s) => (s||"").trim().split(/\s+/).filter(Boolean).length;

const SUBJECTS = ["Mathematics","Physics","Chemistry","Biology","Computer Science",
  "Deep Learning","Machine Learning","History","Geography","English","Economics","Other"];

const SCOL = {
  Mathematics:"#6355d8", Physics:"#3b82f6", Chemistry:"#f59e0b", Biology:"#10b981",
  "Computer Science":"#8b5cf6", "Deep Learning":"#e85d75", "Machine Learning":"#f97316",
  History:"#06b6d4", Geography:"#34d399", English:"#ec4899", Economics:"#facc15", Other:"#64748b"
};

const NOTE_COLORS = ["#6355d8","#e85d75","#f59e0b","#10b981","#3b82f6","#8b5cf6","#f97316","#06b6d4","#ec4899","#34d399","#f87171","#a78bfa"];

const TAGC = {
  important:"#f87171", revision:"#fbbf24", doubt:"#60a5fa",
  formula:"#a78bfa", homework:"#34d399", concept:"#fb923c", project:"#a3e635", exam:"#f43f5e"
};

const DEMO_USERS = [
  { id:"u1", name:"Arjun Sharma",  email:"student@fluorite.app", password:"student123", role:"student", avatar:"AS" },
  { id:"u2", name:"Priya Nair",    email:"teacher@fluorite.app", password:"teacher123", role:"teacher", avatar:"PN" },
  { id:"u3", name:"Admin User",    email:"admin@fluorite.app",   password:"admin123",   role:"admin",   avatar:"AU" },
];

// ── Rich seed notes ──────────────────────────────────────────
const MK = (userId, title, content, subject, tags, color, pinned, daysAgo) => ({
  id: uid(),
  userId,
  title,
  content,
  subject,
  tags,
  color,
  pinned: !!pinned,
  created: dAgo(daysAgo||0),
  updated: dAgo(Math.max(0,(daysAgo||0)-0.3)),
  wordCount: wordCount(content),
  charCount: content.length
});

const SEED_NOTES = (userId) => [
  MK(userId, "Calculus — Limits & Derivatives",
`## Limits

A **limit** describes the value a function approaches as the input approaches some value.

**Notation:** lim(x→a) f(x) = L

### Key Limit Rules
- Sum Rule:     lim[f(x) + g(x)] = lim f(x) + lim g(x)
- Product Rule: lim[f(x)·g(x)]   = lim f(x) · lim g(x)
- L'Hôpital:    If 0/0 or ∞/∞ → differentiate numerator & denominator separately

---

## Derivatives

The derivative measures the **instantaneous rate of change** of a function.

**Definition:** f'(x) = lim(h→0) [f(x+h) - f(x)] / h

### Power Rule
d/dx (xⁿ) = n·xⁿ⁻¹

### Common Derivatives
| Function  | Derivative  |
|-----------|-------------|
| sin x     | cos x       |
| cos x     | −sin x      |
| eˣ        | eˣ          |
| ln x      | 1/x         |
| tan x     | sec²x       |

### Chain Rule
If y = f(g(x)) → dy/dx = f'(g(x)) · g'(x)

### Product Rule
d/dx[u·v] = u'v + uv'

### Quotient Rule
d/dx[u/v] = (u'v − uv') / v²

---

## Practice Tasks
[ ] Find derivative of f(x) = 3x⁴ − 2x² + 7x
[ ] Evaluate lim(x→2) (x²−4)/(x−2)
[ ] Apply chain rule: f(x) = sin(x² + 1)
[ ] Differentiate f(x) = eˣ·ln(x)`,
    "Mathematics", ["formula","important","revision"], "#6355d8", true, 5),

  MK(userId, "Deep Learning — Neural Networks",
`## What is Deep Learning?

Deep Learning is a subset of Machine Learning that uses **multi-layered neural networks** to automatically learn hierarchical representations from raw data.

---

## Neural Network Architecture

### Layer Types
- **Input Layer** — receives raw data (pixels, tokens, numerical features)
- **Hidden Layers** — extract hierarchical features at different levels of abstraction
- **Output Layer** — final prediction or classification

### Neuron Computation
z = Σ(wᵢ · xᵢ) + b
a = activation(z)

---

## Activation Functions

| Function | Formula            | Use Case               |
|----------|--------------------|------------------------|
| ReLU     | max(0, x)          | Hidden layers (default)|
| Sigmoid  | 1/(1+e⁻ˣ)         | Binary output          |
| Softmax  | eˣ/Σeˣ            | Multi-class output     |
| Tanh     | (eˣ−e⁻ˣ)/(eˣ+e⁻ˣ)| RNN hidden states      |
| GELU     | x·Φ(x)            | Transformers           |

---

## Backpropagation

Training algorithm using the chain rule to compute gradients.

1. **Forward Pass** — compute predictions layer by layer
2. **Compute Loss** — Cross-Entropy for classification, MSE for regression
3. **Backward Pass** — propagate gradients using ∂L/∂w
4. **Update Weights** — w ← w − α·∂L/∂w

---

## Common Issues & Solutions
- **Overfitting** → Dropout, L2 regularization, data augmentation
- **Vanishing Gradient** → ReLU activations, batch normalization, residual connections
- **Slow convergence** → Adam optimizer, learning rate scheduling

---

## Famous Architectures
- **CNN** — image recognition (ResNet, VGG, EfficientNet)
- **RNN/LSTM** — sequences, time series
- **Transformer** — NLP and vision (BERT, GPT, ViT)
- **GAN** — generative models (image synthesis)
- **Diffusion** — state-of-art image generation (DALL-E, Stable Diffusion)

[ ] Implement 2-layer NN from scratch in NumPy
[ ] Code backpropagation manually
[ ] Compare Adam vs SGD training curves`,
    "Deep Learning", ["important","concept","revision"], "#e85d75", true, 3),

  MK(userId, "RAG — Retrieval Augmented Generation",
`## What is RAG?

RAG combines **retrieval** (searching a knowledge base) with **generation** (LLM output) to produce factual, grounded responses without retraining the model.

---

## Why RAG?

Plain LLM problems:
- Knowledge cutoff — stale information
- Hallucinations — confident but wrong answers
- No access to private/domain-specific data

RAG solves this by fetching relevant context **at inference time**.

---

## RAG Pipeline

User Query
  → [Embedding Model] → Query Vector
  → [Vector Database] → Top-K Relevant Chunks
  → [Prompt Builder]  → Query + Context
  → [LLM]            → Grounded Answer

---

## Key Components

### 1. Document Ingestion
- Load documents (PDF, web, database, markdown)
- Chunk into segments (~256–512 tokens with overlap)
- Embed with model (text-embedding-3-small, BGE, E5)
- Store in vector DB (FAISS, Pinecone, Weaviate, Chroma)

### 2. Retrieval
- Embed the user query into vector space
- Cosine similarity search → Top-K chunks
- Optional: BM25 sparse retrieval + hybrid fusion

### 3. Generation
- Inject retrieved chunks into LLM system/user prompt
- LLM generates answer grounded in provided context

---

## Advanced Techniques
- **HyDE** — Hypothetical Document Embeddings
- **Re-ranking** — Cross-encoder reranking of candidates
- **Parent-Child Chunking** — retrieve child, inject parent context
- **Self-RAG** — LLM decides when and what to retrieve
- **FLARE** — Forward-Looking Active Retrieval

---

## Tools & Frameworks
- LangChain / LlamaIndex — orchestration pipelines
- FAISS / Pinecone / Weaviate / Chroma — vector stores
- OpenAI / Cohere / HuggingFace — embeddings & LLMs

[ ] Build basic RAG pipeline using LangChain + FAISS
[ ] Implement hybrid BM25 + dense retrieval
[ ] Evaluate retrieval quality with RAGAS`,
    "Computer Science", ["concept","important","project"], "#8b5cf6", false, 2),

  MK(userId, "Transformers & Self-Attention",
`## Why Transformers?

RNNs process sequences **step-by-step** — inherently sequential, hard to parallelize.
Transformers process **all tokens simultaneously** using self-attention mechanisms.

Paper: "Attention Is All You Need" (Vaswani et al., 2017)

---

## Self-Attention Mechanism

For each token, compute how much it should attend to every other token.

### Steps:
1. Project input X into Q, K, V matrices:
   Q = X·Wq,  K = X·Wk,  V = X·Wv

2. Compute scaled dot-product attention:
   Attention(Q,K,V) = softmax(QKᵀ / √dₖ) · V

3. Scale by √dₖ to prevent vanishing gradients in softmax

---

## Multi-Head Attention

Run self-attention h times in parallel with different weight matrices.
- Each head captures different relationship types
- Outputs are concatenated → linear projection

MultiHead(Q,K,V) = Concat(head₁,...,headₕ)·Wᵒ

---

## Transformer Block Structure

Input + Positional Encoding
  → Multi-Head Self-Attention
  → Add & LayerNorm
  → Feed-Forward Network (2 linear + ReLU)
  → Add & LayerNorm
  (repeat N times)

---

## Positional Encoding

Since Transformers have no notion of order, position is injected:
PE(pos, 2i)   = sin(pos / 10000^(2i/d))
PE(pos, 2i+1) = cos(pos / 10000^(2i/d))

---

## Key Models

| Model   | Type          | Use Case                    |
|---------|---------------|-----------------------------|
| BERT    | Encoder-only  | Classification, NER, QA     |
| GPT     | Decoder-only  | Text generation              |
| T5      | Encoder-Decoder| Translation, summarization  |
| ViT     | Encoder-only  | Image classification         |
| LLaMA   | Decoder-only  | Open-source generation       |

[ ] Implement self-attention from scratch in PyTorch
[ ] Compare BERT vs GPT pre-training objectives
[ ] Fine-tune a ViT on custom image dataset`,
    "Deep Learning", ["concept","important"], "#e85d75", false, 2),

  MK(userId, "Machine Learning — Core Algorithms",
`## Supervised Learning

### Linear Regression
- Predicts continuous output
- ŷ = w·x + b
- Loss: MSE = (1/n)Σ(yᵢ − ŷᵢ)²
- Optimized with Gradient Descent

### Logistic Regression
- Binary classification (output probability via sigmoid)
- Loss: Binary Cross-Entropy = −[y·log(ŷ) + (1−y)·log(1−ŷ)]

### Support Vector Machine (SVM)
- Find maximum-margin hyperplane separating classes
- Kernel trick for non-linear data (RBF, Polynomial, Sigmoid)
- C parameter controls margin vs misclassification tradeoff

### Decision Trees & Random Forest
- Split based on Gini Impurity or Information Gain
- Random Forest: ensemble of trees with bagging
- Reduces overfitting through variance reduction

---

## Unsupervised Learning

### K-Means Clustering
1. Initialize K centroids randomly
2. Assign each point to nearest centroid
3. Recompute centroids as cluster means
4. Repeat until convergence

### PCA — Principal Component Analysis
- Reduces dimensionality while preserving variance
- Steps: Standardize → Covariance Matrix → Eigenvectors
- Project data onto top-K principal components

---

## Model Evaluation Metrics

| Metric     | Formula                    | Best For             |
|------------|----------------------------|----------------------|
| Accuracy   | (TP+TN)/Total              | Balanced classes     |
| Precision  | TP/(TP+FP)                | Minimize false pos   |
| Recall     | TP/(TP+FN)                | Minimize false neg   |
| F1 Score   | 2·P·R/(P+R)              | Imbalanced classes   |
| AUC-ROC    | Area under ROC curve       | Ranking performance  |
| RMSE       | √(MSE)                    | Regression           |

---

## Regularization
- **L1 (Lasso)** — adds Σ|w|, creates sparse models
- **L2 (Ridge)** — adds Σw², penalizes large weights
- **Dropout** — randomly zeroes neurons during training
- **Early Stopping** — stop when validation loss stops improving

[ ] Implement Linear Regression from scratch
[ ] Train Random Forest on titanic dataset
[ ] Compare KNN vs SVM on MNIST`,
    "Machine Learning", ["concept","important","formula"], "#f97316", false, 4),

  MK(userId, "Newton's Laws of Motion",
`## Newton's First Law — Law of Inertia

An object at rest stays at rest, and an object in motion continues in motion with the same speed and direction **unless acted upon by an unbalanced external force**.

> Every body persists in its state of rest or uniform motion unless compelled to change by forces impressed upon it.

---

## Newton's Second Law — F = ma

The acceleration of an object is **directly proportional** to the net force and **inversely proportional** to its mass.

**F = m × a**

Where:
- F = Net Force (Newtons, N)
- m = Mass (kilograms, kg)
- a = Acceleration (m/s²)

**Example:**
A 5 kg object with F = 20 N applied:
a = F/m = 20/5 = **4 m/s²**

---

## Newton's Third Law — Action & Reaction

For every action there is an **equal and opposite reaction**.

Examples:
- Rocket exhaust pushes down → rocket moves up
- Swimmer pushes water back → moves forward
- Gun recoil when bullet is fired

---

## Derived Quantities

**Momentum:** p = m·v  (kg·m/s)
**Impulse:** J = F·Δt = Δp
**Work-Energy Theorem:** W = ΔKE = ½mv² − ½mu²
**Power:** P = W/t = F·v

---

## Equations of Motion (Constant Acceleration)
1. v = u + at
2. s = ut + ½at²
3. v² = u² + 2as
4. s = (u+v)/2 · t

[ ] Solve 5 problems using F = ma
[ ] Derive equations of motion from 2nd law
[ ] Explain rocket propulsion using 3rd law`,
    "Physics", ["formula","important","revision"], "#3b82f6", false, 7),

  MK(userId, "Quadratic Equations",
`## Standard Form

**ax² + bx + c = 0**   (where a ≠ 0)

---

## Quadratic Formula

**x = [−b ± √(b²−4ac)] / 2a**

---

## The Discriminant   D = b²−4ac

| D Value | Nature of Roots              |
|---------|------------------------------|
| D > 0   | Two distinct real roots       |
| D = 0   | Two equal (repeated) roots    |
| D < 0   | No real roots (complex pair)  |

---

## Solution Methods

### 1. Factorisation
x² − 5x + 6 = 0
→ (x − 2)(x − 3) = 0
→ x = 2  or  x = 3

### 2. Completing the Square
x² + 6x + 5 = 0
→ (x + 3)² − 9 + 5 = 0
→ (x + 3)² = 4
→ x = −3 ± 2  →  x = −1 or x = −5

### 3. Quadratic Formula (always works)
2x² + 3x − 2 = 0 → a=2, b=3, c=−2
D = 9 + 16 = 25
x = (−3 ± 5) / 4  →  x = ½ or x = −2

---

## Sum & Product of Roots
If α and β are roots of ax²+bx+c=0:
- **Sum:**    α + β = −b/a
- **Product:** α · β = c/a

---

## Graphing: y = ax² + bx + c
- **Vertex:**            x = −b/2a
- **Axis of symmetry:** x = −b/2a
- Opens **up** if a > 0, **down** if a < 0
- **y-intercept:**      (0, c)

[ ] Solve 10 equations using all 3 methods
[ ] Sketch parabola for y = x² − 4x + 3
[ ] Find nature of roots without solving`,
    "Mathematics", ["formula","revision"], "#6355d8", false, 1),

  MK(userId, "Economics — Supply & Demand",
`## Law of Demand

As **price increases**, quantity demanded **decreases** (inverse relationship).
Demand curve slopes **downward** (left to right).

### Shifters of Demand (non-price factors)
- Consumer income (normal vs inferior goods)
- Prices of substitutes & complements
- Consumer tastes and expectations
- Population / number of buyers

---

## Law of Supply

As **price increases**, quantity supplied **increases** (direct relationship).
Supply curve slopes **upward** (left to right).

### Shifters of Supply (non-price factors)
- Input/production costs
- Technology and productivity
- Government taxes & subsidies
- Number of producers
- Future price expectations

---

## Market Equilibrium

Equilibrium occurs where **Qd = Qs**.

- **Surplus** (Excess Supply): Price > Equilibrium → price falls
- **Shortage** (Excess Demand): Price < Equilibrium → price rises

---

## Price Elasticity of Demand (PED)

PED = % change in Qd / % change in Price

| PED        | Type          | Example             |
|------------|---------------|---------------------|
| |PED| > 1  | Elastic       | Luxury goods, holidays |
| |PED| < 1  | Inelastic     | Petrol, medicines   |
| |PED| = 1  | Unit elastic  | —                   |
| PED = 0    | Perfectly inelastic | Essential drugs |
| PED = ∞   | Perfectly elastic | Perfect competition |

## Income Elasticity (YED)
YED = % ΔQd / % ΔIncome
- YED > 0 → Normal good
- YED < 0 → Inferior good
- YED > 1 → Luxury good

[ ] Draw supply-demand diagram with price floor & ceiling
[ ] Calculate PED given price and quantity data
[ ] Analyze effect of a per-unit tax on equilibrium`,
    "Economics", ["revision","important"], "#facc15", false, 3),
];

const SEED_TODOS = (userId) => [
  { id:uid(), userId, text:"Complete Calculus limit problems — Chapter 3", done:false, priority:"high",   created:dAgo(2) },
  { id:uid(), userId, text:"Revise Transformer self-attention mechanism",   done:false, priority:"high",   created:dAgo(1) },
  { id:uid(), userId, text:"Build RAG pipeline with LangChain + FAISS",    done:false, priority:"medium", created:dAgo(1) },
  { id:uid(), userId, text:"Solve 10 quadratic equations practice set",     done:true,  priority:"medium", created:dAgo(3) },
  { id:uid(), userId, text:"Submit Economics supply-demand assignment",     done:false, priority:"high",   created:dAgo(0) },
  { id:uid(), userId, text:"Read Newton's Laws chapter with examples",     done:true,  priority:"low",    created:dAgo(4) },
];

// ══════════════════════════════════════════════════════════════
//  GLOBAL CSS
// ══════════════════════════════════════════════════════════════
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:ital,wght@0,300;0,400;0,500;0,600;0,700;0,800;1,400&family=Lora:ital,wght@0,600;1,400&display=swap');

*, *::before, *::after { box-sizing:border-box; margin:0; padding:0; }
html, body { width:100%; height:100%; overflow:hidden; background:#0c0c14; }
body { font-family:'Plus Jakarta Sans',sans-serif; color:#e2e8f0; }
#root, #app { width:100%; height:100%; display:flex; flex-direction:column; }

::-webkit-scrollbar { width:4px; height:4px; }
::-webkit-scrollbar-track { background:transparent; }
::-webkit-scrollbar-thumb { background:rgba(255,255,255,.12); border-radius:4px; }
::-webkit-scrollbar-thumb:hover { background:rgba(255,255,255,.2); }

textarea, input, select { font-family:inherit; }
input::placeholder, textarea::placeholder { color:rgba(255,255,255,.2); }
select option { background:#151523; color:#e2e8f0; }

@keyframes fadeUp   { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
@keyframes fadeIn   { from{opacity:0;transform:translateY(6px)}  to{opacity:1;transform:translateY(0)} }
@keyframes spin     { to{transform:rotate(360deg)} }
@keyframes pulse    { 0%,100%{opacity:1} 50%{opacity:.4} }
@keyframes scaleIn  { from{opacity:0;transform:scale(.95)} to{opacity:1;transform:scale(1)} }

.fade-up  { animation:fadeUp  .4s ease both; }
.fade-in  { animation:fadeIn  .22s ease both; }

/* ── Buttons ── */
.btn { cursor:pointer; border:none; font-family:inherit;
  transition:opacity .15s, transform .12s, background .15s, box-shadow .15s; }
.btn:hover  { opacity:.88; }
.btn:active { transform:scale(.97); }
.btn-primary {
  background:linear-gradient(135deg,#5c4fd6,#8472f5);
  color:#fff; border-radius:10px; font-weight:600;
  box-shadow:0 4px 16px rgba(92,79,214,.4); }
.btn-primary:hover { box-shadow:0 6px 24px rgba(92,79,214,.6); opacity:1; transform:translateY(-1px); }
.btn-ghost  { background:rgba(255,255,255,.05); border:1px solid rgba(255,255,255,.1); color:#94a3b8; border-radius:8px; }
.btn-ghost:hover  { background:rgba(255,255,255,.1); color:#e2e8f0; }
.btn-danger { background:rgba(248,113,113,.1); border:1px solid rgba(248,113,113,.25); color:#f87171; border-radius:8px; }
.btn-danger:hover { background:rgba(248,113,113,.2); }
.btn-success{ background:rgba(52,211,153,.12); border:1px solid rgba(52,211,153,.25); color:#34d399; border-radius:8px; }
.btn-success:hover { background:rgba(52,211,153,.22); }

/* ── Form inputs ── */
.fl-input {
  width:100%; background:rgba(255,255,255,.06);
  border:1.5px solid rgba(255,255,255,.1); border-radius:10px;
  color:#f1f5f9; outline:none; font-family:inherit;
  transition:border-color .2s, box-shadow .2s, background .2s; }
.fl-input:focus { border-color:#7c6df0; background:rgba(124,109,240,.09); box-shadow:0 0 0 3px rgba(124,109,240,.18); }
.fl-input.err   { border-color:#f87171; box-shadow:0 0 0 3px rgba(248,113,113,.15); }
.fl-sel {
  background:rgba(255,255,255,.05); border:1px solid rgba(255,255,255,.09);
  border-radius:8px; color:#94a3b8; outline:none; cursor:pointer; font-family:inherit; }
.fl-sel:focus { border-color:#7c6df0; color:#e2e8f0; }

/* ── Toolbar btn ── */
.tbtn { background:rgba(255,255,255,.05); border:1px solid rgba(255,255,255,.08);
  border-radius:6px; padding:5px 9px; color:#94a3b8; cursor:pointer;
  font-size:12px; transition:all .15s; font-family:inherit; line-height:1; }
.tbtn:hover  { background:rgba(255,255,255,.11); color:#e2e8f0; }
.tbtn.active { background:rgba(92,79,214,.25); border-color:rgba(92,79,214,.5); color:#a89ff5; }

/* ── Sidebar item ── */
.sitem { transition:background .15s, color .15s; cursor:pointer; }
.sitem:hover { background:rgba(255,255,255,.06)!important; }

/* ── Note card ── */
.ncard { transition:transform .18s, box-shadow .18s, border-color .2s; animation:fadeIn .22s ease; }
.ncard:hover { transform:translateY(-2px); box-shadow:0 10px 32px rgba(0,0,0,.45); }

/* ── Tag pill ── */
.tag { display:inline-flex; align-items:center; gap:3px;
  padding:2px 8px; border-radius:20px; font-size:11px; font-weight:600; letter-spacing:.3px; }

/* ── Modal ── */
.modal-bg { position:fixed; inset:0; background:rgba(0,0,0,.78);
  backdrop-filter:blur(10px); z-index:500;
  display:flex; align-items:center; justify-content:center; padding:1rem; }
.modal { background:#13131f; border:1px solid rgba(255,255,255,.1);
  border-radius:18px; padding:2rem; width:100%;
  animation:scaleIn .22s ease; max-height:90vh; overflow-y:auto; }

/* ── Progress bar ── */
.pbar  { height:5px; border-radius:3px; background:rgba(255,255,255,.07); overflow:hidden; }
.pfill { height:100%; border-radius:3px; transition:width .5s ease; }

/* ── Spinner ── */
.spin { width:18px; height:18px; border:2px solid rgba(255,255,255,.2);
  border-top-color:#fff; border-radius:50%; animation:spin .7s linear infinite; }

/* ── Focus mode overlay ── */
.focus-overlay { position:fixed; inset:0; background:#08080f; z-index:600; display:flex; flex-direction:column; }

/* ── Flowchart SVG node hover ── */
.fcnode { transition:filter .2s; cursor:pointer; }
.fcnode:hover { filter:brightness(1.2); }

/* ── Rendered markdown-like content ── */
.note-preview h2  { font-size:16px; font-weight:700; color:#e2e8f0; margin:12px 0 6px; }
.note-preview h3  { font-size:14px; font-weight:600; color:#cbd5e1; margin:10px 0 4px; }
.note-preview p   { font-size:13px; color:#94a3b8; line-height:1.7; margin-bottom:6px; }
.note-preview code{ background:rgba(124,109,240,.15); color:#a89ff5; padding:1px 5px; border-radius:4px; font-size:12px; }
.note-preview table{ border-collapse:collapse; width:100%; margin:8px 0; font-size:12px; }
.note-preview th  { background:rgba(255,255,255,.06); color:#cbd5e1; padding:5px 8px; text-align:left; border:1px solid rgba(255,255,255,.08); }
.note-preview td  { color:#94a3b8; padding:5px 8px; border:1px solid rgba(255,255,255,.06); }
.note-preview li  { font-size:13px; color:#94a3b8; line-height:1.8; margin-left:16px; }
.note-preview hr  { border:none; border-top:1px solid rgba(255,255,255,.08); margin:12px 0; }
.note-preview blockquote { border-left:3px solid #5c4fd6; padding-left:12px; color:#64748b; font-style:italic; font-size:13px; margin:8px 0; }
`;

// ══════════════════════════════════════════════════════════════
//  TINY SHARED COMPONENTS
// ══════════════════════════════════════════════════════════════
const Tag = ({ label, onRemove }) => {
  const c = TAGC[label] || "#94a3b8";
  return (
    <span className="tag" style={{ background:`${c}22`, color:c, border:`1px solid ${c}44` }}>
      #{label}
      {onRemove && (
        <span onClick={e=>{e.stopPropagation();onRemove();}}
          style={{cursor:"pointer",opacity:.7,marginLeft:2,fontSize:12}}>×</span>
      )}
    </span>
  );
};

const Spinner = () => <div className="spin" />;

// ══════════════════════════════════════════════════════════════
//  SIMPLE MARKDOWN → JSX RENDERER (no external deps)
// ══════════════════════════════════════════════════════════════
function renderMarkdown(text) {
  if (!text) return <p className="note-preview" style={{color:"#334155",fontSize:13}}>No content</p>;
  const lines = text.split("\n");
  const out = [];
  let i = 0, key = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Heading 2
    if (line.startsWith("## ")) { out.push(<h2 key={key++} className="note-preview">{line.slice(3)}</h2>); i++; continue; }
    // Heading 3
    if (line.startsWith("### ")) { out.push(<h3 key={key++} className="note-preview">{line.slice(4)}</h3>); i++; continue; }
    // Heading 1
    if (line.startsWith("# ")) { out.push(<h2 key={key++} className="note-preview" style={{fontSize:18}}>{line.slice(2)}</h2>); i++; continue; }
    // HR
    if (line.match(/^---+$/)) { out.push(<hr key={key++} className="note-preview"/>); i++; continue; }
    // Blockquote
    if (line.startsWith("> ")) { out.push(<blockquote key={key++} className="note-preview">{line.slice(2)}</blockquote>); i++; continue; }
    // Table row
    if (line.includes("|") && line.trim().startsWith("|")) {
      const rows = [line];
      i++;
      if (i < lines.length && lines[i].match(/^\|[-| :]+\|$/)) i++; // skip separator
      while (i < lines.length && lines[i].includes("|") && lines[i].trim().startsWith("|")) {
        rows.push(lines[i]); i++;
      }
      const parseRow = (r) => r.split("|").filter((c,idx,arr)=>idx>0&&idx<arr.length-1).map(c=>c.trim());
      const [header,...body] = rows.map(parseRow);
      out.push(
        <table key={key++} className="note-preview">
          <thead><tr>{header.map((h,j)=><th key={j} className="note-preview">{h}</th>)}</tr></thead>
          <tbody>{body.map((r,j)=><tr key={j}>{r.map((c,k)=><td key={k} className="note-preview">{c}</td>)}</tr>)}</tbody>
        </table>
      );
      continue;
    }
    // Bullet list
    if (line.match(/^[-*]\s/)) {
      const items = [];
      while (i < lines.length && lines[i].match(/^[-*]\s/)) {
        items.push(<li key={i} className="note-preview">{inlineFormat(lines[i].slice(2))}</li>);
        i++;
      }
      out.push(<ul key={key++} style={{margin:"4px 0 8px",paddingLeft:0,listStyleType:"disc"}}>{items}</ul>);
      continue;
    }
    // Numbered list
    if (line.match(/^\d+\.\s/)) {
      const items = [];
      while (i < lines.length && lines[i].match(/^\d+\.\s/)) {
        items.push(<li key={i} className="note-preview">{inlineFormat(lines[i].replace(/^\d+\.\s/,""))}</li>);
        i++;
      }
      out.push(<ol key={key++} style={{margin:"4px 0 8px",paddingLeft:20}}>{items}</ol>);
      continue;
    }
    // Checkbox
    if (line.match(/^\[[ x]\]\s/)) {
      const done = line.startsWith("[x]");
      out.push(
        <p key={key++} style={{fontSize:13,color:done?"#475569":"#94a3b8",textDecoration:done?"line-through":"none",display:"flex",alignItems:"center",gap:6,margin:"2px 0"}}>
          <span style={{width:14,height:14,borderRadius:3,border:done?"none":"1px solid #475569",background:done?"#34d399":"transparent",display:"inline-flex",alignItems:"center",justifyContent:"center",fontSize:10,color:"#000",flexShrink:0}}>{done?"✓":""}</span>
          {line.slice(4)}
        </p>
      );
      i++; continue;
    }
    // Empty line
    if (!line.trim()) { out.push(<div key={key++} style={{height:8}}/>); i++; continue; }
    // Normal paragraph
    out.push(<p key={key++} className="note-preview">{inlineFormat(line)}</p>);
    i++;
  }
  return <div>{out}</div>;
}

function inlineFormat(text) {
  // **bold**, _italic_, `code`
  const parts = [];
  let remaining = text, k = 0;
  while (remaining) {
    const boldMatch = remaining.match(/\*\*(.+?)\*\*/);
    const italMatch = remaining.match(/_(.+?)_/);
    const codeMatch = remaining.match(/`(.+?)`/);
    const matches = [boldMatch, italMatch, codeMatch].filter(Boolean)
      .sort((a,b) => a.index - b.index);
    if (!matches.length) { parts.push(remaining); break; }
    const m = matches[0];
    if (m.index > 0) parts.push(remaining.slice(0, m.index));
    if (m === boldMatch) parts.push(<strong key={k++} style={{color:"#e2e8f0",fontWeight:700}}>{m[1]}</strong>);
    else if (m === italMatch) parts.push(<em key={k++} style={{color:"#94a3b8"}}>{m[1]}</em>);
    else parts.push(<code key={k++} className="note-preview">{m[1]}</code>);
    remaining = remaining.slice(m.index + m[0].length);
  }
  return parts;
}

// ══════════════════════════════════════════════════════════════
//  LOGIN PAGE
// ══════════════════════════════════════════════════════════════
function LoginPage({ onLogin }) {
  const [tab,    setTab]    = useState("login");
  const [email,  setEmail]  = useState("");
  const [pw,     setPw]     = useState("");
  const [name,   setName]   = useState("");
  const [cpw,    setCpw]    = useState("");
  const [role,   setRole]   = useState("student");
  const [showP,  setShowP]  = useState(false);
  const [showC,  setShowC]  = useState(false);
  const [errors, setErrors] = useState({});
  const [loading,setLoading]= useState(false);
  const [mounted,setMounted]= useState(false);
  const [users,  setUsers]  = useState(() => {
    try { return JSON.parse(localStorage.getItem("fl_users")) || [...DEMO_USERS]; }
    catch { return [...DEMO_USERS]; }
  });

  useEffect(() => { setTimeout(() => setMounted(true), 60); }, []);

  const pwStr = pw ? [pw.length>=6,pw.length>=10,/[A-Z]/.test(pw),/[0-9]/.test(pw),/[^A-Za-z0-9]/.test(pw)].filter(Boolean).length : 0;
  const strL  = ["","Weak","Fair","Good","Strong","Very Strong"][pwStr];
  const strC  = ["","#f87171","#fb923c","#facc15","#4ade80","#34d399"][pwStr];

  const setF = (f,v) => {
    if(f==="email")setEmail(v); if(f==="pw")setPw(v); if(f==="name")setName(v); if(f==="cpw")setCpw(v);
    setErrors(p => { const n={...p}; delete n[f]; return n; });
  };

  const validate = () => {
    const e={};
    if(!email.trim()) e.email="Email required";
    else if(!/\S+@\S+\.\S+/.test(email)) e.email="Invalid email";
    if(!pw) e.pw="Password required";
    else if(pw.length<6) e.pw="Min 6 characters";
    if(tab==="register"){
      if(!name.trim()) e.name="Name required";
      if(cpw!==pw) e.cpw="Passwords don't match";
    }
    return e;
  };

  const submit = () => {
    const e=validate(); if(Object.keys(e).length){setErrors(e);return;}
    setErrors({}); setLoading(true);
    setTimeout(() => {
      if (tab==="login") {
        const u=users.find(x=>x.email.toLowerCase()===email.toLowerCase()&&x.password===pw);
        if(!u){setErrors({pw:"Invalid email or password"});setLoading(false);return;}
        localStorage.setItem("fl_session",JSON.stringify(u)); onLogin(u);
      } else {
        if(users.find(x=>x.email.toLowerCase()===email.toLowerCase())){setErrors({email:"Email already registered"});setLoading(false);return;}
        const ini=name.trim().split(" ").map(w=>w[0]).join("").toUpperCase().slice(0,2);
        const nu={id:uid(),name:name.trim(),email:email.toLowerCase(),password:pw,role,avatar:ini};
        const upd=[...users,nu]; setUsers(upd);
        localStorage.setItem("fl_users",JSON.stringify(upd));
        localStorage.setItem("fl_session",JSON.stringify(nu)); onLogin(nu);
      }
    }, 1200);
  };

  const ROLES=[{id:"student",l:"Student",e:"🎓"},{id:"teacher",l:"Teacher",e:"📚"},{id:"parent",l:"Parent",e:"👨‍👩‍👧"},{id:"admin",l:"Admin",e:"🏫"}];

  return (
    <div style={{position:"fixed",inset:0,background:"linear-gradient(135deg,#0f0c29 0%,#1a1a2e 55%,#16213e 100%)",display:"flex",alignItems:"center",justifyContent:"center",padding:"1.5rem",overflow:"auto"}}>
      {/* background blobs */}
      <div style={{position:"fixed",inset:0,pointerEvents:"none",overflow:"hidden"}}>
        {[{w:460,h:460,t:"-12%",l:"-6%",c:"rgba(92,79,214,.15)"},{w:360,h:360,t:"62%",l:"66%",c:"rgba(56,189,248,.1)"},{w:300,h:300,t:"38%",l:"5%",c:"rgba(167,139,250,.07)"}].map((b,i)=>(
          <div key={i} style={{position:"absolute",width:b.w,height:b.h,top:b.t,left:b.l,borderRadius:"50%",background:b.c,filter:"blur(70px)"}}/>
        ))}
      </div>

      <div className={mounted?"fade-up":""} style={{width:"100%",maxWidth:430,position:"relative",zIndex:1,opacity:mounted?1:0}}>
        {/* Logo */}
        <div style={{display:"flex",alignItems:"center",justifyContent:"center",gap:10,marginBottom:"1.75rem"}}>
          <div style={{width:44,height:44,borderRadius:13,background:"linear-gradient(135deg,#5c4fd6,#8472f5)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:22,fontWeight:800,color:"#fff",boxShadow:"0 4px 18px rgba(92,79,214,.5)"}}>F</div>
          <span style={{fontSize:24,fontWeight:800,color:"#f1f5f9",letterSpacing:"-0.5px"}}>Fluorite</span>
        </div>

        {/* Card */}
        <div style={{background:"rgba(255,255,255,.05)",backdropFilter:"blur(28px)",WebkitBackdropFilter:"blur(28px)",border:"1px solid rgba(255,255,255,.1)",borderRadius:20,padding:"2rem",boxShadow:"0 24px 64px rgba(0,0,0,.5)"}}>
          <h1 style={{fontSize:22,fontWeight:700,color:"#f1f5f9",marginBottom:4}}>
            {tab==="login"?"Welcome back 👋":"Create account ✨"}
          </h1>
          <p style={{fontSize:14,color:"rgba(255,255,255,.35)",marginBottom:"1.5rem"}}>
            {tab==="login"?"Sign in to your knowledge workspace":"Start your learning journey today"}
          </p>

          {/* Tab switcher */}
          <div style={{display:"flex",background:"rgba(0,0,0,.35)",borderRadius:11,padding:4,marginBottom:"1.5rem",gap:4}}>
            {["login","register"].map(t=>(
              <button key={t} className="btn" onClick={()=>{setTab(t);setErrors({});}}
                style={{flex:1,padding:"9px",borderRadius:8,fontSize:14,fontWeight:500,
                  background:tab===t?"rgba(132,114,245,.85)":"transparent",
                  color:tab===t?"#fff":"rgba(255,255,255,.38)",
                  boxShadow:tab===t?"0 2px 8px rgba(92,79,214,.35)":"none",
                  transition:"all .2s"}}>
                {t==="login"?"Sign In":"Register"}
              </button>
            ))}
          </div>

          {/* Name (register only) */}
          {tab==="register"&&(
            <div style={{marginBottom:"1rem"}}>
              <label style={{display:"block",fontSize:13,fontWeight:500,color:"rgba(255,255,255,.5)",marginBottom:6}}>Full name</label>
              <div style={{position:"relative"}}>
                <span style={{position:"absolute",left:12,top:"50%",transform:"translateY(-50%)",fontSize:15,pointerEvents:"none"}}>👤</span>
                <input className={`fl-input${errors.name?" err":""}`} value={name} onChange={e=>setF("name",e.target.value)} placeholder="Your full name" style={{height:44,paddingLeft:40,paddingRight:14,fontSize:14}}/>
              </div>
              {errors.name&&<p style={{fontSize:12,color:"#f87171",marginTop:5}}>{errors.name}</p>}
            </div>
          )}

          {/* Role (register only) */}
          {tab==="register"&&(
            <div style={{marginBottom:"1rem"}}>
              <label style={{display:"block",fontSize:13,fontWeight:500,color:"rgba(255,255,255,.5)",marginBottom:8}}>I am a</label>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
                {ROLES.map(r=>(
                  <div key={r.id} onClick={()=>setRole(r.id)}
                    style={{padding:"11px 8px",borderRadius:11,cursor:"pointer",textAlign:"center",
                      border:role===r.id?"1.5px solid #8472f5":"1.5px solid rgba(255,255,255,.08)",
                      background:role===r.id?"rgba(132,114,245,.18)":"rgba(255,255,255,.03)",
                      transition:"all .18s"}}>
                    <div style={{fontSize:22,marginBottom:4}}>{r.e}</div>
                    <div style={{fontSize:13,fontWeight:500,color:role===r.id?"#c4baff":"rgba(255,255,255,.4)"}}>{r.l}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Email */}
          <div style={{marginBottom:"1rem"}}>
            <label style={{display:"block",fontSize:13,fontWeight:500,color:"rgba(255,255,255,.5)",marginBottom:6}}>Email address</label>
            <div style={{position:"relative"}}>
              <span style={{position:"absolute",left:12,top:"50%",transform:"translateY(-50%)",fontSize:15,pointerEvents:"none"}}>✉️</span>
              <input className={`fl-input${errors.email?" err":""}`} type="email" value={email} onChange={e=>setF("email",e.target.value)} onKeyDown={e=>e.key==="Enter"&&submit()} placeholder="you@school.edu" style={{height:44,paddingLeft:40,paddingRight:14,fontSize:14}}/>
            </div>
            {errors.email&&<p style={{fontSize:12,color:"#f87171",marginTop:5}}>{errors.email}</p>}
          </div>

          {/* Password */}
          <div>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:6}}>
              <label style={{fontSize:13,fontWeight:500,color:"rgba(255,255,255,.5)"}}>Password</label>
              {tab==="login"&&<span style={{fontSize:13,color:"#8472f5",cursor:"pointer"}} onClick={()=>alert("Reset link sent to your email!")}>Forgot password?</span>}
            </div>
            <div style={{position:"relative"}}>
              <span style={{position:"absolute",left:12,top:"50%",transform:"translateY(-50%)",fontSize:15,pointerEvents:"none"}}>🔒</span>
              <input className={`fl-input${errors.pw?" err":""}`} type={showP?"text":"password"} value={pw} onChange={e=>setF("pw",e.target.value)} onKeyDown={e=>e.key==="Enter"&&submit()} placeholder={tab==="login"?"Enter password":"Min. 6 characters"} style={{height:44,paddingLeft:40,paddingRight:42,fontSize:14}}/>
              <button className="btn" onClick={()=>setShowP(p=>!p)} style={{position:"absolute",right:10,top:"50%",transform:"translateY(-50%)",background:"none",color:"rgba(255,255,255,.3)",fontSize:15,padding:3}}>{showP?"🙈":"👁"}</button>
            </div>
            {errors.pw&&<p style={{fontSize:12,color:"#f87171",marginTop:5}}>{errors.pw}</p>}
            {tab==="register"&&pw&&(
              <div style={{marginTop:8}}>
                <div style={{display:"flex",gap:4,marginBottom:4}}>
                  {[1,2,3,4,5].map(i=><div key={i} style={{flex:1,height:3,borderRadius:2,background:i<=pwStr?strC:"rgba(255,255,255,.08)",transition:"background .25s"}}/>)}
                </div>
                <span style={{fontSize:11,color:strC,fontWeight:500}}>{strL}</span>
              </div>
            )}
          </div>

          {/* Confirm password */}
          {tab==="register"&&(
            <div style={{marginTop:"1rem"}}>
              <label style={{display:"block",fontSize:13,fontWeight:500,color:"rgba(255,255,255,.5)",marginBottom:6}}>Confirm password</label>
              <div style={{position:"relative"}}>
                <span style={{position:"absolute",left:12,top:"50%",transform:"translateY(-50%)",fontSize:15,pointerEvents:"none"}}>🔒</span>
                <input className={`fl-input${errors.cpw?" err":""}`} type={showC?"text":"password"} value={cpw} onChange={e=>setF("cpw",e.target.value)} placeholder="Re-enter password" style={{height:44,paddingLeft:40,paddingRight:42,fontSize:14}}/>
                <button className="btn" onClick={()=>setShowC(p=>!p)} style={{position:"absolute",right:10,top:"50%",transform:"translateY(-50%)",background:"none",color:"rgba(255,255,255,.3)",fontSize:15,padding:3}}>{showC?"🙈":"👁"}</button>
              </div>
              {errors.cpw&&<p style={{fontSize:12,color:"#f87171",marginTop:5}}>{errors.cpw}</p>}
              {cpw&&cpw===pw&&<p style={{fontSize:12,color:"#4ade80",marginTop:5}}>✓ Passwords match</p>}
            </div>
          )}

          {/* Submit button */}
          <button className="btn btn-primary" onClick={submit} disabled={loading}
            style={{width:"100%",padding:"13px",fontSize:15,marginTop:"1.5rem",display:"flex",alignItems:"center",justifyContent:"center",gap:8,opacity:loading?.65:1}}>
            {loading?<><Spinner/>{tab==="login"?"Signing in…":"Creating account…"}</>:tab==="login"?"Sign in →":"Create Account →"}
          </button>

          {/* Divider */}
          <div style={{display:"flex",alignItems:"center",gap:12,margin:"1.25rem 0",color:"rgba(255,255,255,.18)",fontSize:13}}>
            <div style={{flex:1,height:"0.5px",background:"rgba(255,255,255,.08)"}}/>or continue with<div style={{flex:1,height:"0.5px",background:"rgba(255,255,255,.08)"}}/>
          </div>

          {/* SSO buttons */}
          <div style={{display:"flex",gap:10}}>
            {[
              {label:"Google",icon:<svg width="14" height="14" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>},
              {label:"Microsoft",icon:<svg width="14" height="14" viewBox="0 0 24 24"><path fill="#f35325" d="M1 1h10v10H1z"/><path fill="#81bc06" d="M13 1h10v10H13z"/><path fill="#05a6f0" d="M1 13h10v10H1z"/><path fill="#ffba08" d="M13 13h10v10H13z"/></svg>},
            ].map(p=>(
              <button key={p.label} className="btn btn-ghost" onClick={()=>alert(`${p.label} SSO — coming soon!`)}
                style={{flex:1,padding:"10px",fontSize:13,fontWeight:500,display:"flex",alignItems:"center",justifyContent:"center",gap:7,transition:"all .18s"}}>
                {p.icon}{p.label}
              </button>
            ))}
          </div>

          {/* Demo credentials hint */}
          <div style={{marginTop:"1.25rem",padding:"10px 14px",background:"rgba(92,79,214,.1)",border:"1px solid rgba(92,79,214,.2)",borderRadius:10,fontSize:12,color:"#a89ff5",lineHeight:1.6}}>
            💡 <strong>Demo credentials:</strong><br/>
            student@fluorite.app / student123
          </div>
        </div>

        <p style={{textAlign:"center",marginTop:"1.25rem",fontSize:13,color:"rgba(255,255,255,.2)"}}>
          By signing in you agree to our <span style={{color:"#8472f5",cursor:"pointer"}}>Terms</span> & <span style={{color:"#8472f5",cursor:"pointer"}}>Privacy Policy</span>
        </p>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════
//  FLOWCHART GENERATOR — builds SVG from note content
// ══════════════════════════════════════════════════════════════
function NoteFlowchart({ note, onClose }) {
  if (!note) return null;

  // Parse headings & bullets from note content to build a hierarchy
  const lines = note.content.split("\n").filter(l => l.trim());
  const nodes = [];

  // Always start with the note title
  nodes.push({ id:"n0", label:note.title, type:"title", level:0, children:[] });

  let h2Idx = null, h3Idx = null;
  lines.forEach((line, i) => {
    if (line.startsWith("## ")) {
      const n = { id:`n${nodes.length}`, label:line.slice(3).trim(), type:"h2", level:1, parent:"n0" };
      nodes.push(n); h2Idx = n.id; h3Idx = null;
    } else if (line.startsWith("### ")) {
      const parent = h2Idx || "n0";
      const n = { id:`n${nodes.length}`, label:line.slice(4).trim(), type:"h3", level:2, parent };
      nodes.push(n); h3Idx = n.id;
    } else if (line.match(/^[-*]\s/) && nodes.length < 25) {
      const parent = h3Idx || h2Idx || "n0";
      nodes.push({ id:`n${nodes.length}`, label:line.slice(2).trim().slice(0,50)+(line.length>52?"…":""), type:"bullet", level:3, parent });
    }
  });

  // Layout: BFS per level
  const byLevel = {};
  nodes.forEach(n => { (byLevel[n.level] = byLevel[n.level]||[]).push(n); });

  const W = 800, NODE_W = 160, NODE_H = 44, LEVEL_H = 100;
  const totalLevels = Math.max(...nodes.map(n=>n.level));
  const svgH = (totalLevels + 1) * LEVEL_H + 80;

  // Assign x,y positions
  Object.entries(byLevel).forEach(([lvl, lvlNodes]) => {
    const y = Number(lvl) * LEVEL_H + 50;
    const totalW = lvlNodes.length * (NODE_W + 20);
    const startX = (W - totalW) / 2 + NODE_W/2;
    lvlNodes.forEach((n, i) => {
      n.x = startX + i * (NODE_W + 20);
      n.y = y;
    });
  });

  // Build edges
  const edges = nodes.filter(n=>n.parent).map(n => {
    const p = nodes.find(x=>x.id===n.parent);
    return p ? { x1:p.x, y1:p.y+NODE_H/2, x2:n.x, y2:n.y-NODE_H/2 } : null;
  }).filter(Boolean);

  const typeStyle = {
    title:  { fill:"#5c4fd6", stroke:"#8472f5", textColor:"#fff" },
    h2:     { fill:"#1a1a30", stroke:"#6355d8", textColor:"#a89ff5" },
    h3:     { fill:"#1a2230", stroke:"#3b82f6", textColor:"#93c5fd" },
    bullet: { fill:"#131a20", stroke:"#10b981", textColor:"#6ee7b7" },
  };

  return (
    <div className="modal-bg" onClick={onClose}>
      <div onClick={e=>e.stopPropagation()} style={{background:"#0f0f1f",border:"1px solid rgba(255,255,255,.1)",borderRadius:18,padding:"1.5rem",width:"95%",maxWidth:900,maxHeight:"90vh",display:"flex",flexDirection:"column",gap:16,animation:"scaleIn .22s ease"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",flexShrink:0}}>
          <div>
            <h3 style={{fontSize:17,fontWeight:700,color:"#f1f5f9"}}>📊 Note Flowchart</h3>
            <p style={{fontSize:12,color:"#475569",marginTop:2}}>Visual structure of: <strong style={{color:"#a89ff5"}}>{note.title}</strong></p>
          </div>
          <button className="btn btn-ghost" onClick={onClose} style={{padding:"7px 16px",fontSize:13}}>✕ Close</button>
        </div>
        <div style={{overflowX:"auto",overflowY:"auto",flex:1}}>
          <svg width={W} height={svgH} style={{display:"block",minWidth:600}}>
            <defs>
              <marker id="arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
                <path d="M0,0 L0,6 L8,3 z" fill="rgba(255,255,255,.2)"/>
              </marker>
            </defs>
            {/* Edges */}
            {edges.map((e,i)=>(
              <line key={i} x1={e.x1} y1={e.y1} x2={e.x2} y2={e.y2}
                stroke="rgba(255,255,255,.15)" strokeWidth="1.5"
                strokeDasharray="4 3" markerEnd="url(#arrow)"/>
            ))}
            {/* Nodes */}
            {nodes.map(n=>{
              const s=typeStyle[n.type]||typeStyle.bullet;
              const label = n.label.length>22 ? n.label.slice(0,20)+"…" : n.label;
              return (
                <g key={n.id} className="fcnode" transform={`translate(${n.x-NODE_W/2},${n.y-NODE_H/2})`}>
                  <rect width={NODE_W} height={NODE_H} rx="8" fill={s.fill} stroke={s.stroke} strokeWidth="1.5"/>
                  <text x={NODE_W/2} y={NODE_H/2+1} textAnchor="middle" dominantBaseline="middle"
                    fill={s.textColor} fontSize={n.type==="title"?13:11} fontWeight={n.type==="title"?700:500}
                    fontFamily="Plus Jakarta Sans, sans-serif">
                    {label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
        <p style={{fontSize:11,color:"#1e293b",textAlign:"center",flexShrink:0}}>
          {nodes.length} nodes · {edges.length} connections · based on headings and bullet points
        </p>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════
//  NEW NOTE MODAL — structured note creation form
// ══════════════════════════════════════════════════════════════
function NewNoteModal({ onSave, onClose, editNote }) {
  const isEdit = !!editNote;
  const [title,   setTitle]   = useState(editNote?.title   || "");
  const [content, setContent] = useState(editNote?.content || "");
  const [subject, setSubject] = useState(editNote?.subject || "Other");
  const [color,   setColor]   = useState(editNote?.color   || "#6355d8");
  const [tags,    setTags]    = useState(editNote?.tags    || []);
  const [pinned,  setPinned]  = useState(editNote?.pinned  || false);
  const [tagInput,setTagInput]= useState("");
  const [tab,     setTab]     = useState("write"); // write | preview

  const save = () => {
    if (!title.trim()) return alert("Please enter a title.");
    const note = {
      ...(editNote||{}),
      title: title.trim(), content, subject, color, tags, pinned,
      wordCount: wordCount(content), charCount: content.length,
      updated: nowMs(),
      ...(isEdit?{}:{id:uid(),created:nowMs()})
    };
    onSave(note);
  };

  const addTag = () => {
    const t = tagInput.trim().toLowerCase().replace(/\s/g,"");
    if(t && !tags.includes(t)){ setTags(p=>[...p,t]); setTagInput(""); }
  };

  const TEMPLATES = {
    "Blank":        "",
    "Lecture Note": "## Overview\n\n\n\n## Key Concepts\n\n- \n- \n- \n\n## Formulas\n\n\n\n## Summary\n\n\n\n## To-Do\n[ ] \n[ ] ",
    "Formula Sheet":"## Formulas\n\n| Formula | Description |\n|---------|-------------|\n|         |             |\n\n## Derivations\n\n\n\n## Practice Problems\n[ ] \n[ ] ",
    "Concept Map":  "## Core Concept\n\n\n\n## Sub-Concepts\n\n### Sub-topic 1\n\n\n\n### Sub-topic 2\n\n\n\n## Connections\n\n- \n- \n\n## Examples\n\n",
    "Summary":      "## Main Topic\n\n\n\n## Key Points\n\n- \n- \n- \n\n## Important Facts\n\n\n\n## Conclusion\n\n",
  };

  return (
    <div className="modal-bg" onClick={onClose}>
      <div onClick={e=>e.stopPropagation()} className="modal" style={{maxWidth:780,width:"96%",padding:"1.5rem"}}>
        {/* Header */}
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:"1.25rem",gap:10}}>
          <div>
            <h2 style={{fontSize:18,fontWeight:700,color:"#f1f5f9"}}>{isEdit?"✏️ Edit Note":"✨ Create New Note"}</h2>
            <p style={{fontSize:13,color:"#475569",marginTop:2}}>{isEdit?"Make changes and save":"Fill in the details below to add your note"}</p>
          </div>
          <button className="btn btn-ghost" onClick={onClose} style={{padding:"7px 14px",fontSize:13,flexShrink:0}}>✕ Cancel</button>
        </div>

        {/* Title + meta row */}
        <div style={{display:"grid",gridTemplateColumns:"1fr auto auto",gap:10,marginBottom:"1rem",alignItems:"start"}}>
          <div>
            <label style={{display:"block",fontSize:12,fontWeight:500,color:"rgba(255,255,255,.45)",marginBottom:5}}>NOTE TITLE *</label>
            <input className="fl-input" value={title} onChange={e=>setTitle(e.target.value)}
              placeholder="Enter note title…" style={{height:42,padding:"0 14px",fontSize:15,fontWeight:600}}/>
          </div>
          <div>
            <label style={{display:"block",fontSize:12,fontWeight:500,color:"rgba(255,255,255,.45)",marginBottom:5}}>SUBJECT</label>
            <select value={subject} onChange={e=>setSubject(e.target.value)} className="fl-sel" style={{height:42,padding:"0 10px",fontSize:13}}>
              {SUBJECTS.map(s=><option key={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label style={{display:"block",fontSize:12,fontWeight:500,color:"rgba(255,255,255,.45)",marginBottom:5}}>COLOR</label>
            <div style={{display:"flex",gap:6,padding:"8px 10px",background:"rgba(255,255,255,.05)",borderRadius:8,border:"1px solid rgba(255,255,255,.09)"}}>
              {NOTE_COLORS.slice(0,6).map(c=>(
                <div key={c} onClick={()=>setColor(c)} style={{width:20,height:20,borderRadius:"50%",background:c,cursor:"pointer",border:color===c?"3px solid #fff":"2px solid transparent",transition:"border .15s"}}/>
              ))}
            </div>
          </div>
        </div>

        {/* Tags row */}
        <div style={{marginBottom:"1rem"}}>
          <label style={{display:"block",fontSize:12,fontWeight:500,color:"rgba(255,255,255,.45)",marginBottom:6}}>TAGS</label>
          <div style={{display:"flex",gap:8,alignItems:"center",flexWrap:"wrap"}}>
            {/* Preset tags */}
            {Object.keys(TAGC).map(t=>(
              <span key={t} onClick={()=>setTags(p=>p.includes(t)?p.filter(x=>x!==t):[...p,t])}
                className="tag" style={{background:TAGC[t]+(tags.includes(t)?"44":"18"),color:TAGC[t],cursor:"pointer",border:`1px solid ${TAGC[t]}${tags.includes(t)?"88":"30"}`,padding:"4px 10px",userSelect:"none"}}>
                #{t}{tags.includes(t)&&" ✓"}
              </span>
            ))}
            {/* Custom tag input */}
            <div style={{display:"flex",gap:6,alignItems:"center"}}>
              <input value={tagInput} onChange={e=>setTagInput(e.target.value.toLowerCase().replace(/\s/g,""))}
                onKeyDown={e=>e.key==="Enter"&&addTag()}
                placeholder="+ custom tag" style={{height:30,paddingLeft:10,paddingRight:10,fontSize:12,background:"rgba(255,255,255,.05)",border:"1px solid rgba(255,255,255,.09)",borderRadius:20,color:"#e2e8f0",outline:"none",width:110}}/>
            </div>
            {/* Active tags */}
            <div style={{display:"flex",gap:5,flexWrap:"wrap"}}>{tags.map(t=><Tag key={t} label={t} onRemove={()=>setTags(p=>p.filter(x=>x!==t))}/>)}</div>
            {/* Pin toggle */}
            <label style={{display:"flex",alignItems:"center",gap:6,cursor:"pointer",marginLeft:"auto",fontSize:13,color:"#64748b"}}>
              <input type="checkbox" checked={pinned} onChange={e=>setPinned(e.target.checked)} style={{accentColor:"#5c4fd6",width:14,height:14}}/>
              📌 Pinned
            </label>
          </div>
        </div>

        {/* Templates (only for new notes) */}
        {!isEdit&&(
          <div style={{marginBottom:"1rem"}}>
            <label style={{display:"block",fontSize:12,fontWeight:500,color:"rgba(255,255,255,.45)",marginBottom:6}}>TEMPLATE</label>
            <div style={{display:"flex",gap:7,flexWrap:"wrap"}}>
              {Object.keys(TEMPLATES).map(k=>(
                <button key={k} className="btn tbtn" onClick={()=>setContent(TEMPLATES[k])}
                  style={{fontSize:11,padding:"5px 12px"}}>{k}</button>
              ))}
            </div>
          </div>
        )}

        {/* Write / Preview tabs */}
        <div style={{display:"flex",gap:4,background:"rgba(0,0,0,.3)",borderRadius:9,padding:3,marginBottom:10,width:"fit-content"}}>
          {["write","preview"].map(t=>(
            <button key={t} className="btn" onClick={()=>setTab(t)}
              style={{padding:"6px 16px",borderRadius:7,fontSize:13,fontWeight:500,textTransform:"capitalize",
                background:tab===t?"rgba(132,114,245,.8)":"transparent",
                color:tab===t?"#fff":"rgba(255,255,255,.4)"}}>
              {t==="write"?"✏️ Write":"👁 Preview"}
            </button>
          ))}
        </div>

        {/* Toolbar */}
        {tab==="write"&&(
          <div style={{display:"flex",gap:5,flexWrap:"wrap",marginBottom:8,padding:"8px 10px",background:"rgba(255,255,255,.03)",borderRadius:8,border:"1px solid rgba(255,255,255,.06)"}}>
            {[["**","**","B"],["_","_","I"],["`","`","</>"],["# ","","H1"],["## ","","H2"],["### ","","H3"]].map(([p,s,l])=>(
              <button key={l} className="tbtn" onClick={()=>{
                const ta=document.getElementById("note-textarea"); if(!ta) return;
                const st=ta.selectionStart, en=ta.selectionEnd, sel=content.substring(st,en);
                const v=content.substring(0,st)+p+sel+s+content.substring(en);
                setContent(v); setTimeout(()=>{ta.focus();ta.setSelectionRange(st+p.length,en+p.length);},0);
              }} style={{fontWeight:l==="B"?700:500,fontStyle:l==="I"?"italic":"normal"}}>{l}</button>
            ))}
            {[["- ","• List"],["1. ","1. Num"],["[ ] ","☐ Task"],["---\n","─ HR"],["| Col1 | Col2 |\n|------|------|\n|      |      |\n","⊞ Table"],["```\n","</> Code"],["## ","## Heading"],["---\n","─────"]].map(([p,l])=>(
              <button key={l} className="tbtn" onClick={()=>{
                const ta=document.getElementById("note-textarea"); if(!ta) return;
                const v=content.substring(0,ta.selectionStart)+p+content.substring(ta.selectionEnd);
                setContent(v);
              }} style={{fontSize:11}}>{l}</button>
            ))}
          </div>
        )}

        {/* Content area */}
        {tab==="write"?(
          <textarea id="note-textarea" value={content} onChange={e=>setContent(e.target.value)}
            style={{width:"100%",height:260,padding:"14px",background:"rgba(255,255,255,.04)",border:"1px solid rgba(255,255,255,.08)",borderRadius:10,color:"#cbd5e1",fontSize:13,lineHeight:1.85,resize:"vertical",outline:"none",fontFamily:"'Plus Jakarta Sans',sans-serif",minHeight:180}}
            placeholder={"Write your note here…\n\nMarkdown supported:\n  **bold**   _italic_   `code`\n  # Heading   ## Sub-heading\n  - bullet list\n  [ ] checkbox task\n  | table | syntax |\n  ---  (horizontal rule)"}
          />
        ):(
          <div style={{height:260,overflowY:"auto",padding:"14px",background:"rgba(255,255,255,.04)",border:"1px solid rgba(255,255,255,.08)",borderRadius:10,minHeight:180}}>
            {renderMarkdown(content)}
          </div>
        )}

        {/* Footer */}
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginTop:"1rem",gap:10}}>
          <span style={{fontSize:12,color:"#334155"}}>{wordCount(content)} words · {content.length} chars</span>
          <div style={{display:"flex",gap:8}}>
            <button className="btn btn-ghost" onClick={onClose} style={{padding:"10px 20px",fontSize:14}}>Cancel</button>
            <button className="btn btn-primary" onClick={save} style={{padding:"10px 28px",fontSize:14}}>
              {isEdit?"💾 Save Changes":"✨ Create Note"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════
//  MAIN APP
// ══════════════════════════════════════════════════════════════
function MainApp({ user, onLogout }) {
  const NK = `fl_notes_${user.id}`;
  const TK = `fl_todos_${user.id}`;
  const RK = `fl_trash_${user.id}`;

  // ── Core data ──────────────────────────────────────────────
  const [notes,setNotes] = useState(()=>{ try{const s=JSON.parse(localStorage.getItem(NK));return s?.length?s:SEED_NOTES(user.id);}catch{return SEED_NOTES(user.id);} });
  const [todos,setTodos] = useState(()=>{ try{const s=JSON.parse(localStorage.getItem(TK));return s?.length?s:SEED_TODOS(user.id);}catch{return SEED_TODOS(user.id);} });
  const [trash,setTrash] = useState(()=>{ try{return JSON.parse(localStorage.getItem(RK))||[];}catch{return [];} });

  // ── UI state ───────────────────────────────────────────────
  const [view,        setView]        = useState("notes");
  const [activeId,    setActiveId]    = useState(null);
  const [search,      setSearch]      = useState("");
  const [filterSub,   setFilterSub]   = useState("All");
  const [filterTag,   setFilterTag]   = useState("All");
  const [sortBy,      setSortBy]      = useState("updated");
  const [gridView,    setGridView]    = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [showUserMenu,setShowUserMenu]= useState(false);
  const [showLogout,  setShowLogout]  = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [toast,       setToast]       = useState(null); // {msg, type}
  const [darkMode,    setDarkMode]    = useState(true);
  const [navHistory,  setNavHistory]  = useState(["notes"]); // back stack
  const [historyIdx,  setHistoryIdx]  = useState(0);

  // ── Modals ─────────────────────────────────────────────────
  const [showNewNote,    setShowNewNote]    = useState(false);
  const [editingNote,    setEditingNote]    = useState(null);   // note obj or null
  const [flowchartNote,  setFlowchartNote]  = useState(null);   // note obj or null

  // ── Todo UI ────────────────────────────────────────────────
  const [newTodo, setNewTodo]   = useState("");
  const [todoPri, setTodoPri]   = useState("medium");

  // ── Persist ────────────────────────────────────────────────
  useEffect(()=>{ localStorage.setItem(NK,JSON.stringify(notes)); },[notes]);
  useEffect(()=>{ localStorage.setItem(TK,JSON.stringify(todos)); },[todos]);
  useEffect(()=>{ localStorage.setItem(RK,JSON.stringify(trash)); },[trash]);

  // ── Toast helper ───────────────────────────────────────────
  const showToast = useCallback((msg, type="success") => {
    setToast({msg, type});
    setTimeout(()=>setToast(null), 2800);
  }, []);

  // ── Navigation with history ─────────────────────────────────
  const navigateTo = useCallback((v) => {
    setView(v);
    setNavHistory(prev => {
      const trimmed = prev.slice(0, historyIdx + 1);
      if (trimmed[trimmed.length-1] === v) return trimmed;
      return [...trimmed, v];
    });
    setHistoryIdx(prev => prev + 1);
  }, [historyIdx]);

  const goBack = useCallback(() => {
    if (historyIdx <= 0) return;
    const newIdx = historyIdx - 1;
    setHistoryIdx(newIdx);
    setView(navHistory[newIdx]);
  }, [historyIdx, navHistory]);

  const canGoBack = historyIdx > 0;

  // ── Keyboard shortcuts ─────────────────────────────────────
  useEffect(() => {
    const handler = (e) => {
      if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
      if (e.ctrlKey || e.metaKey) {
        if (e.key==="n") { e.preventDefault(); setShowNewNote(true); }
        if (e.key==="k") { e.preventDefault(); navigateTo("notes"); }
        if (e.key==="d") { e.preventDefault(); navigateTo("dashboard"); }
        if (e.key==="t") { e.preventDefault(); navigateTo("todo"); }
        if (e.key=="/") { e.preventDefault(); setShowShortcuts(true); }
      }
      if (e.key==="Escape") { setShowNewNote(false); setEditingNote(null); setShowLogout(false); setShowProfile(false); setShowShortcuts(false); }
    };
    window.addEventListener("keydown", handler);
    return ()=>window.removeEventListener("keydown", handler);
  }, [navigateTo]);

  // ── Derived ────────────────────────────────────────────────
  const activeNote = notes.find(n=>n.id===activeId) || null;

  const filtered = notes
    .filter(n => {
      const q=search.toLowerCase();
      return (!q || n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q) || n.subject.toLowerCase().includes(q))
        && (filterSub==="All" || n.subject===filterSub)
        && (filterTag==="All" || n.tags.includes(filterTag));
    })
    .sort((a,b)=>{
      if (a.pinned!==b.pinned) return b.pinned-a.pinned;
      if (sortBy==="updated") return b.updated-a.updated;
      if (sortBy==="created") return b.created-a.created;
      if (sortBy==="title")   return a.title.localeCompare(b.title);
      return 0;
    });

  const allTags    = [...new Set(notes.flatMap(n=>n.tags))];
  const totalWords = notes.reduce((a,n)=>a+(n.wordCount||0),0);
  const subCounts  = SUBJECTS.reduce((acc,s)=>({...acc,[s]:notes.filter(n=>n.subject===s).length}),{});
  const doneTodos  = todos.filter(t=>t.done).length;
  const progress   = todos.length ? Math.round((doneTodos/todos.length)*100) : 0;

  // ── Note CRUD ──────────────────────────────────────────────
  const saveNote = (noteData) => {
    if (noteData.id && notes.find(n=>n.id===noteData.id)) {
      setNotes(prev => prev.map(n => n.id===noteData.id ? {...n,...noteData} : n));
      showToast("Note updated ✓");
    } else {
      const n = { userId:user.id, ...noteData, id:noteData.id||uid(), created:nowMs(), updated:nowMs() };
      setNotes(prev => [n, ...prev]);
      setActiveId(n.id);
      navigateTo("notes");
      showToast("Note created ✓");
    }
    setShowNewNote(false);
    setEditingNote(null);
  };

  const deleteNote = (id) => {
    const n = notes.find(x=>x.id===id);
    if (n) setTrash(prev=>[{...n,deletedAt:nowMs()},...prev]);
    setNotes(prev=>prev.filter(x=>x.id!==id));
    if (activeId===id) setActiveId(null);
    showToast("Note moved to trash 🗑️", "info");
  };

  const restoreNote = (id) => {
    const n=trash.find(x=>x.id===id);
    if(n){ const{deletedAt,...rest}=n; setNotes(prev=>[rest,...prev]); }
    setTrash(prev=>prev.filter(x=>x.id!==id));
    showToast("Note restored ✓");
  };

  const togglePin = (id) => { setNotes(prev=>prev.map(n=>n.id===id?{...n,pinned:!n.pinned}:n)); showToast("Pin toggled 📌", "info"); };
  const dupNote   = (note) => { const d={...note,id:uid(),title:note.title+" (copy)",created:nowMs(),updated:nowMs(),pinned:false}; setNotes(prev=>[d,...prev]); showToast("Note duplicated ✓"); };

  // ── Todo CRUD ──────────────────────────────────────────────
  const addTodo = () => {
    if(!newTodo.trim()) return;
    setTodos(prev=>[{id:uid(),userId:user.id,text:newTodo.trim(),done:false,priority:todoPri,created:nowMs()},...prev]);
    setNewTodo("");
  };

  // ── SIDEBAR ────────────────────────────────────────────────
  const Sidebar = () => (
    <div style={{width:sidebarOpen?226:64,background:"#090910",borderRight:"1px solid rgba(255,255,255,.06)",display:"flex",flexDirection:"column",transition:"width .25s ease",overflow:"hidden",flexShrink:0,zIndex:10}}>
      {/* Logo + Back button row */}
      <div style={{padding:"16px 14px 12px",display:"flex",alignItems:"center",gap:8,borderBottom:"1px solid rgba(255,255,255,.05)"}}>
        {/* Back button */}
        <button className="btn tbtn" onClick={goBack} disabled={!canGoBack}
          title="Go back"
          style={{padding:"5px 8px",fontSize:13,opacity:canGoBack?1:0.25,flexShrink:0,borderRadius:8,minWidth:28}}>
          ←
        </button>
        <div style={{width:34,height:34,borderRadius:10,background:"linear-gradient(135deg,#5c4fd6,#8472f5)",display:"flex",alignItems:"center",justifyContent:"center",fontWeight:800,fontSize:16,flexShrink:0,boxShadow:"0 4px 12px rgba(92,79,214,.45)"}}>F</div>
        {sidebarOpen&&<span style={{fontWeight:800,fontSize:16,letterSpacing:"-0.3px",whiteSpace:"nowrap"}}>Fluorite</span>}
      </div>

      {/* New note button */}
      <div style={{padding:"10px 10px 6px"}}>
        <button className="btn btn-primary" onClick={()=>setShowNewNote(true)}
          style={{width:"100%",padding:sidebarOpen?"9px 14px":"9px",fontSize:13,fontWeight:600,display:"flex",alignItems:"center",justifyContent:sidebarOpen?"flex-start":"center",gap:8}}>
          <span style={{fontSize:16}}>✏️</span>{sidebarOpen&&"New Note"}
        </button>
      </div>

      {/* Nav */}
      <nav style={{flex:1,padding:"4px 8px",overflowY:"auto"}}>
        {[
          {id:"notes",     icon:"📝", label:"My Notes",   badge:notes.length},
          {id:"dashboard", icon:"📊", label:"Dashboard",  badge:null},
          {id:"todo",      icon:"✅", label:"To-Do List", badge:todos.filter(t=>!t.done).length||null},
          {id:"trash",     icon:"🗑️", label:"Trash",      badge:trash.length||null},
        ].map(item=>(
          <div key={item.id} className="sitem"
            onClick={()=>{navigateTo(item.id);if(item.id!=="notes")setActiveId(null);}}
            style={{display:"flex",alignItems:"center",gap:10,padding:"9px 10px",borderRadius:9,marginBottom:2,
              background:view===item.id?"rgba(92,79,214,.18)":"transparent",
              color:view===item.id?"#a89ff5":"#64748b",
              justifyContent:sidebarOpen?"flex-start":"center"}}>
            <span style={{fontSize:16,flexShrink:0}}>{item.icon}</span>
            {sidebarOpen&&<>
              <span style={{fontSize:13,fontWeight:500,flex:1}}>{item.label}</span>
              {item.badge!=null&&<span style={{fontSize:10,background:"rgba(255,255,255,.08)",padding:"1px 6px",borderRadius:20,fontWeight:600}}>{item.badge}</span>}
            </>}
          </div>
        ))}

        {/* Subjects */}
        {sidebarOpen&&<>
          <div style={{fontSize:10,fontWeight:700,color:"#1e2a3a",padding:"14px 10px 6px",letterSpacing:1,textTransform:"uppercase"}}>Subjects</div>
          {SUBJECTS.filter(s=>subCounts[s]>0).map(s=>(
            <div key={s} className="sitem"
              onClick={()=>{setFilterSub(s);navigateTo("notes");}}
              style={{display:"flex",alignItems:"center",gap:8,padding:"7px 10px",borderRadius:9,marginBottom:1,
                color:filterSub===s?"#a89ff5":"#475569",
                background:filterSub===s?"rgba(92,79,214,.12)":"transparent",fontSize:12,fontWeight:500}}>
              <span style={{width:6,height:6,borderRadius:"50%",background:SCOL[s]||"#64748b",flexShrink:0}}/>
              {s}
              <span style={{marginLeft:"auto",fontSize:10,color:"#1e2a3a"}}>{subCounts[s]}</span>
            </div>
          ))}
        </>}
      </nav>

      {/* Bottom: shortcuts hint + user */}
      <div style={{padding:"10px",borderTop:"1px solid rgba(255,255,255,.05)"}}>
        {sidebarOpen&&(
          <button className="btn btn-ghost" onClick={()=>setShowShortcuts(true)}
            style={{width:"100%",padding:"7px 10px",fontSize:11,marginBottom:6,color:"#334155",display:"flex",alignItems:"center",gap:6,justifyContent:"center"}}>
            ⌨️ Shortcuts
          </button>
        )}

        {sidebarOpen?(
          <div style={{display:"flex",alignItems:"center",gap:9,padding:"8px 10px",borderRadius:10,background:"rgba(255,255,255,.04)",cursor:"pointer",position:"relative"}} onClick={e=>{e.stopPropagation();setShowUserMenu(p=>!p);}}>
            <div style={{width:30,height:30,borderRadius:"50%",background:"rgba(92,79,214,.3)",border:"2px solid rgba(92,79,214,.5)",display:"flex",alignItems:"center",justifyContent:"center",fontWeight:700,fontSize:11,color:"#a89ff5",flexShrink:0}}>{user.avatar}</div>
            <div style={{flex:1,minWidth:0}}>
              <p style={{fontSize:12,fontWeight:600,color:"#e2e8f0",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{user.name}</p>
              <p style={{fontSize:10,color:"#475569",textTransform:"capitalize"}}>{user.role}</p>
            </div>
            <span style={{fontSize:11,color:"#475569"}}>⋯</span>
            {showUserMenu&&(
              <div style={{position:"absolute",bottom:"calc(100% + 8px)",left:0,right:0,background:"#151523",border:"1px solid rgba(255,255,255,.1)",borderRadius:10,overflow:"hidden",zIndex:50,boxShadow:"0 8px 28px rgba(0,0,0,.55)"}}>
                <div style={{padding:"10px 14px",borderBottom:"1px solid rgba(255,255,255,.06)"}}>
                  <p style={{fontSize:12,color:"#94a3b8"}}>{user.email}</p>
                </div>
                <div className="sitem" onClick={()=>{setShowProfile(true);setShowUserMenu(false);}} style={{padding:"10px 14px",fontSize:13,color:"#a89ff5",display:"flex",alignItems:"center",gap:8}}>👤 My Profile</div>
                <div className="sitem" onClick={()=>{setShowShortcuts(true);setShowUserMenu(false);}} style={{padding:"10px 14px",fontSize:13,color:"#64748b",display:"flex",alignItems:"center",gap:8}}>⌨️ Shortcuts</div>
                <div className="sitem" onClick={()=>{setShowLogout(true);setShowUserMenu(false);}} style={{padding:"10px 14px",fontSize:13,color:"#f87171",display:"flex",alignItems:"center",gap:8,borderTop:"1px solid rgba(255,255,255,.05)"}}>🚪 Sign out</div>
              </div>
            )}
          </div>
        ):(
          <div style={{display:"flex",justifyContent:"center",cursor:"pointer"}} onClick={e=>{e.stopPropagation();setShowUserMenu(p=>!p);}}>
            <div style={{width:30,height:30,borderRadius:"50%",background:"rgba(92,79,214,.3)",border:"2px solid rgba(92,79,214,.5)",display:"flex",alignItems:"center",justifyContent:"center",fontWeight:700,fontSize:11,color:"#a89ff5"}}>{user.avatar}</div>
          </div>
        )}
        <button className="btn btn-ghost" onClick={()=>setSidebarOpen(p=>!p)} style={{width:"100%",padding:"7px",marginTop:6,fontSize:12,display:"flex",alignItems:"center",justifyContent:"center"}}>
          {sidebarOpen?"◀ Collapse":"▶"}
        </button>
      </div>
    </div>
  );

  // ── NOTES LIST ─────────────────────────────────────────────
  const NotesList = () => (
    <div style={{width:activeId?310:"100%",minWidth:activeId?280:0,borderRight:activeId?"1px solid rgba(255,255,255,.06)":"none",display:"flex",flexDirection:"column",transition:"width .25s",overflow:"hidden",flexShrink:0}}>
      <div style={{padding:"14px 14px 10px",borderBottom:"1px solid rgba(255,255,255,.06)",background:"#090910",flexShrink:0}}>
        <div style={{display:"flex",alignItems:"center",gap:7,marginBottom:9}}>
          <h2 style={{fontSize:16,fontWeight:700,flex:1,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>
            {filterSub!=="All"?filterSub:"All Notes"}
            <span style={{fontSize:12,fontWeight:400,color:"#475569",marginLeft:6}}>{filtered.length}</span>
          </h2>
          <button className="btn tbtn" onClick={()=>setGridView(p=>!p)} title="Toggle layout" style={{padding:"5px 8px"}}>{gridView?"☰":"⊞"}</button>
          <select value={sortBy} onChange={e=>setSortBy(e.target.value)} className="fl-sel" style={{fontSize:11,padding:"5px 7px"}}>
            <option value="updated">Updated</option>
            <option value="created">Created</option>
            <option value="title">A–Z</option>
          </select>
          {filterSub!=="All"&&<button className="btn tbtn" onClick={()=>setFilterSub("All")} style={{padding:"5px 7px"}}>✕</button>}
        </div>
        <div style={{position:"relative"}}>
          <span style={{position:"absolute",left:9,top:"50%",transform:"translateY(-50%)",fontSize:12,pointerEvents:"none"}}>🔍</span>
          <input type="search" value={search} onChange={e=>setSearch(e.target.value)}
            style={{width:"100%",height:34,paddingLeft:28,paddingRight:10,fontSize:13,background:"rgba(255,255,255,.05)",border:"1px solid rgba(255,255,255,.08)",borderRadius:8,color:"#e2e8f0",outline:"none"}}
            placeholder="Search notes…"/>
        </div>
        {allTags.length>0&&(
          <div style={{display:"flex",gap:5,marginTop:8,flexWrap:"wrap"}}>
            <span onClick={()=>setFilterTag("All")} className="tag" style={{background:filterTag==="All"?"rgba(92,79,214,.3)":"rgba(255,255,255,.06)",color:filterTag==="All"?"#a89ff5":"#64748b",cursor:"pointer"}}>All</span>
            {allTags.map(t=>(
              <span key={t} onClick={()=>setFilterTag(filterTag===t?"All":t)} className="tag"
                style={{background:TAGC[t]?(TAGC[t]+(filterTag===t?"44":"18")):"rgba(255,255,255,.06)",color:TAGC[t]||"#64748b",cursor:"pointer",border:filterTag===t?`1px solid ${TAGC[t]||"#64748b"}`:"1px solid transparent"}}>
                #{t}
              </span>
            ))}
          </div>
        )}
      </div>
      <div style={{flex:1,overflowY:"auto",padding:10}}>
        {filtered.length===0?(
          <div style={{textAlign:"center",padding:"50px 20px",color:"#334155"}}>
            <div style={{fontSize:44,marginBottom:12}}>📭</div>
            <p style={{fontSize:14,fontWeight:500,marginBottom:16}}>No notes found</p>
            <button className="btn btn-primary" onClick={()=>setShowNewNote(true)} style={{padding:"9px 20px",fontSize:13}}>✏️ New Note</button>
          </div>
        ):(
          <div style={{display:gridView?"grid":"flex",gridTemplateColumns:gridView?"repeat(auto-fill,minmax(190px,1fr))":undefined,flexDirection:gridView?undefined:"column",gap:9}}>
            {filtered.map(note=>(
              <div key={note.id} className="ncard" onClick={()=>setActiveId(note.id)}
                style={{background:activeId===note.id?"rgba(92,79,214,.14)":"rgba(255,255,255,.03)",
                  border:`1px solid ${activeId===note.id?"rgba(92,79,214,.45)":"rgba(255,255,255,.07)"}`,
                  borderTop:`3px solid ${note.color}`,borderRadius:11,padding:12,cursor:"pointer",
                  display:"flex",flexDirection:"column",gap:7,minHeight:gridView?125:undefined,position:"relative"}}>
                {note.pinned&&<span style={{position:"absolute",top:8,right:8,fontSize:11}}>📌</span>}
                <p style={{fontWeight:600,fontSize:13,color:"#e2e8f0",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",paddingRight:note.pinned?18:0}}>{note.title}</p>
                <p style={{fontSize:11,color:"#475569",lineHeight:1.55,overflow:"hidden",display:"-webkit-box",WebkitLineClamp:2,WebkitBoxOrient:"vertical"}}>{(note.content||"").replace(/[*#`\[\]_>|]/g,"").slice(0,120)||"No content"}</p>
                {note.tags.length>0&&<div style={{display:"flex",flexWrap:"wrap",gap:4}}>{note.tags.slice(0,2).map(t=><Tag key={t} label={t}/>)}{note.tags.length>2&&<span style={{fontSize:10,color:"#475569"}}>+{note.tags.length-2}</span>}</div>}
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginTop:"auto"}}>
                  <span style={{fontSize:10,color:SCOL[note.subject]||"#64748b",fontWeight:600}}>{note.subject}</span>
                  <span style={{fontSize:10,color:"#334155"}}>{fmtDate(note.updated)}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  // ── NOTE DETAIL VIEW (read + actions) ──────────────────────
  const NoteDetail = () => {
    if (!activeNote) return (
      <div style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",background:"#0d0d1a",color:"#1e293b",gap:10}}>
        <div style={{fontSize:56}}>📝</div>
        <p style={{fontSize:16,fontWeight:500,color:"#334155"}}>Select a note to view</p>
        <p style={{fontSize:13,color:"#1e293b"}}>or create a new one</p>
        <button className="btn btn-primary" onClick={()=>setShowNewNote(true)} style={{marginTop:10,padding:"11px 28px",fontSize:14}}>✏️ New Note</button>
      </div>
    );
    return (
      <div style={{flex:1,display:"flex",flexDirection:"column",background:"#0d0d1a",overflow:"hidden",minWidth:0}}>
        {/* Top action bar */}
        <div style={{padding:"10px 20px",borderBottom:"1px solid rgba(255,255,255,.06)",display:"flex",alignItems:"center",gap:8,background:"#090910",flexShrink:0,flexWrap:"wrap"}}>
          <select value={activeNote.subject} onChange={e=>setNotes(prev=>prev.map(n=>n.id===activeNote.id?{...n,subject:e.target.value,updated:nowMs()}:n))}
            className="fl-sel" style={{fontSize:12,padding:"5px 9px"}}>
            {SUBJECTS.map(s=><option key={s}>{s}</option>)}
          </select>
          <div style={{display:"flex",gap:5,flexWrap:"wrap"}}>
            {activeNote.tags.map(t=><Tag key={t} label={t}/>)}
          </div>
          <div style={{marginLeft:"auto",display:"flex",gap:7,alignItems:"center",flexShrink:0}}>
            <button className="btn tbtn" onClick={()=>setFlowchartNote(activeNote)} style={{fontSize:12}}>📊 Flowchart</button>
            <button className="btn tbtn" onClick={()=>togglePin(activeNote.id)} style={{fontSize:12}}>
              {activeNote.pinned?"📌 Pinned":"📍 Pin"}
            </button>
            <button className="btn tbtn" onClick={()=>dupNote(activeNote)} style={{fontSize:12}}>⧉ Duplicate</button>
            <button className="btn btn-success" onClick={()=>setEditingNote(activeNote)} style={{padding:"5px 14px",fontSize:12}}>✏️ Edit</button>
            <button className="btn btn-danger"  onClick={()=>deleteNote(activeNote.id)}  style={{padding:"5px 12px",fontSize:12}}>🗑️ Delete</button>
          </div>
        </div>

        {/* Note content */}
        <div style={{flex:1,overflowY:"auto",padding:"28px 32px"}}>
          <div style={{maxWidth:760,margin:"0 auto"}}>
            {/* Title */}
            <div style={{borderLeft:`4px solid ${activeNote.color}`,paddingLeft:16,marginBottom:20}}>
              <h1 style={{fontSize:26,fontWeight:800,color:"#f1f5f9",fontFamily:"'Lora',Georgia,serif",lineHeight:1.3,marginBottom:8}}>{activeNote.title}</h1>
              <div style={{display:"flex",gap:12,alignItems:"center",flexWrap:"wrap",fontSize:12,color:"#475569"}}>
                <span style={{color:SCOL[activeNote.subject]||"#64748b",fontWeight:600}}>{activeNote.subject}</span>
                <span>·</span>
                <span>{fmtDate(activeNote.updated)}</span>
                <span>·</span>
                <span>{activeNote.wordCount||0} words</span>
                <span>·</span>
                <span>{activeNote.charCount||0} chars</span>
                {activeNote.pinned&&<><span>·</span><span>📌 Pinned</span></>}
              </div>
            </div>

            {/* Rendered content */}
            <div style={{lineHeight:1.8}}>
              {renderMarkdown(activeNote.content || "")}
            </div>

            {/* Tags row at bottom */}
            {activeNote.tags.length>0&&(
              <div style={{marginTop:24,paddingTop:16,borderTop:"1px solid rgba(255,255,255,.06)",display:"flex",gap:6,flexWrap:"wrap"}}>
                {activeNote.tags.map(t=><Tag key={t} label={t}/>)}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div style={{padding:"8px 20px",borderTop:"1px solid rgba(255,255,255,.05)",background:"#090910",flexShrink:0,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
          <span style={{fontSize:11,color:"#1e293b"}}>Created {fmtDate(activeNote.created)} · Updated {fmtTime(activeNote.updated)}</span>
          <button className="btn btn-ghost" onClick={()=>setActiveId(null)} style={{padding:"5px 12px",fontSize:12}}>← Back to list</button>
        </div>
      </div>
    );
  };

  // ── DASHBOARD ──────────────────────────────────────────────
  const Dashboard = () => {
    const [dTab, setDTab] = useState("overview");
    const recent = [...notes].sort((a,b)=>b.updated-a.updated).slice(0,6);
    const usedSubs = Object.entries(subCounts).filter(([,c])=>c>0).sort((a,b)=>b[1]-a[1]);
    const PC = {high:"#f87171",medium:"#fbbf24",low:"#34d399"};

    return (
      <div style={{flex:1,overflowY:"auto",padding:"22px 24px",background:"#0d0d1a"}}>
        <div style={{maxWidth:980,margin:"0 auto"}}>
          {/* Header */}
          <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:22,flexWrap:"wrap",gap:10}}>
            <div>
              <h2 style={{fontSize:22,fontWeight:800,marginBottom:2}}>👋 Hello, {user.name.split(" ")[0]}!</h2>
              <p style={{fontSize:13,color:"#475569"}}>{fmtDate(nowMs())} · {notes.length} notes · {totalWords.toLocaleString()} words</p>
            </div>
            <button className="btn btn-primary" onClick={()=>setShowNewNote(true)} style={{padding:"9px 20px",fontSize:13}}>✏️ New Note</button>
          </div>

          {/* Stat cards */}
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(130px,1fr))",gap:12,marginBottom:24}}>
            {[
              {icon:"📝",label:"Total Notes",   val:notes.length,               col:"#8b7cf0"},
              {icon:"✍️",label:"Total Words",   val:totalWords.toLocaleString(),col:"#34d399"},
              {icon:"📚",label:"Subjects",      val:usedSubs.length,            col:"#60a5fa"},
              {icon:"✅",label:"Tasks Done",    val:`${doneTodos}/${todos.length}`,col:"#fbbf24"},
              {icon:"📌",label:"Pinned Notes",  val:notes.filter(n=>n.pinned).length,col:"#f97316"},
              {icon:"🗑️",label:"In Trash",     val:trash.length,               col:"#f87171"},
            ].map(s=>(
              <div key={s.label} style={{background:"rgba(255,255,255,.03)",border:"1px solid rgba(255,255,255,.07)",borderRadius:12,padding:"14px 16px",transition:"transform .18s,box-shadow .18s",cursor:"default"}}
                onMouseEnter={e=>{e.currentTarget.style.transform="translateY(-3px)";e.currentTarget.style.boxShadow="0 10px 30px rgba(0,0,0,.4)";}}
                onMouseLeave={e=>{e.currentTarget.style.transform="none";e.currentTarget.style.boxShadow="none";}}>
                <div style={{fontSize:20,marginBottom:6}}>{s.icon}</div>
                <div style={{fontSize:22,fontWeight:700,color:s.col}}>{s.val}</div>
                <div style={{fontSize:11,color:"#64748b",marginTop:2,fontWeight:500}}>{s.label}</div>
              </div>
            ))}
          </div>

          {/* Tabs */}
          <div style={{display:"flex",gap:4,background:"rgba(0,0,0,.3)",borderRadius:10,padding:4,marginBottom:20,width:"fit-content"}}>
            {["overview","subjects","activity"].map(t=>(
              <button key={t} className="btn" onClick={()=>setDTab(t)}
                style={{padding:"7px 18px",borderRadius:8,fontSize:13,fontWeight:500,textTransform:"capitalize",
                  background:dTab===t?"rgba(132,114,245,.85)":"transparent",
                  color:dTab===t?"#fff":"rgba(255,255,255,.4)"}}>
                {t}
              </button>
            ))}
          </div>

          {/* ── Overview ── */}
          {dTab==="overview"&&(
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:20}}>
              {/* Task progress */}
              <div style={{background:"rgba(255,255,255,.03)",border:"1px solid rgba(255,255,255,.07)",borderRadius:14,padding:20}}>
                <div style={{display:"flex",justifyContent:"space-between",marginBottom:10}}>
                  <p style={{fontSize:14,fontWeight:600}}>Task Progress</p>
                  <span style={{fontSize:16,color:"#fbbf24",fontWeight:700}}>{progress}%</span>
                </div>
                <div className="pbar" style={{marginBottom:12}}>
                  <div className="pfill" style={{width:`${progress}%`,background:"linear-gradient(90deg,#5c4fd6,#34d399)"}}/>
                </div>
                <p style={{fontSize:12,color:"#475569",marginBottom:14}}>{doneTodos} of {todos.length} tasks completed</p>
                {todos.filter(t=>!t.done).slice(0,4).map(t=>(
                  <div key={t.id} style={{display:"flex",alignItems:"center",gap:9,padding:"8px 0",borderTop:"1px solid rgba(255,255,255,.04)"}}>
                    <div onClick={()=>setTodos(prev=>prev.map(x=>x.id===t.id?{...x,done:true}:x))}
                      style={{width:16,height:16,borderRadius:"50%",border:`2px solid ${PC[t.priority]}`,cursor:"pointer",flexShrink:0}}/>
                    <span style={{flex:1,fontSize:12,color:"#94a3b8",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{t.text}</span>
                    <span style={{fontSize:10,color:PC[t.priority],fontWeight:600}}>{t.priority}</span>
                  </div>
                ))}
              </div>

              {/* Recent notes */}
              <div style={{background:"rgba(255,255,255,.03)",border:"1px solid rgba(255,255,255,.07)",borderRadius:14,padding:20}}>
                <p style={{fontSize:14,fontWeight:600,marginBottom:14}}>Recently Updated</p>
                {recent.map(n=>(
                  <div key={n.id} onClick={()=>{setActiveId(n.id);navigateTo("notes");}}
                    style={{display:"flex",alignItems:"center",gap:10,padding:"9px 0",borderBottom:"1px solid rgba(255,255,255,.04)",cursor:"pointer"}}>
                    <div style={{width:3,height:34,borderRadius:2,background:n.color,flexShrink:0}}/>
                    <div style={{flex:1,minWidth:0}}>
                      <p style={{fontSize:12,fontWeight:600,color:"#e2e8f0",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{n.title}</p>
                      <p style={{fontSize:10,color:"#475569"}}>{n.subject} · {fmtDate(n.updated)}</p>
                    </div>
                    <span style={{fontSize:10,color:"#334155",flexShrink:0}}>{n.wordCount||0}w</span>
                  </div>
                ))}
              </div>

              {/* Subject bar chart */}
              <div style={{background:"rgba(255,255,255,.03)",border:"1px solid rgba(255,255,255,.07)",borderRadius:14,padding:20,gridColumn:"1/-1"}}>
                <p style={{fontSize:14,fontWeight:600,marginBottom:16}}>Notes & Words by Subject</p>
                <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(200px,1fr))",gap:12}}>
                  {usedSubs.map(([s,c])=>{
                    const words=notes.filter(n=>n.subject===s).reduce((a,n)=>a+(n.wordCount||0),0);
                    return (
                      <div key={s} onClick={()=>{setFilterSub(s);navigateTo("notes");}}
                        style={{background:"rgba(255,255,255,.03)",borderRadius:10,padding:"12px 14px",cursor:"pointer",border:`1px solid ${SCOL[s]||"#64748b"}22`,transition:"border-color .2s"}}
                        onMouseEnter={e=>e.currentTarget.style.borderColor=SCOL[s]||"#64748b"}
                        onMouseLeave={e=>e.currentTarget.style.borderColor=`${SCOL[s]||"#64748b"}22`}>
                        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}>
                          <span style={{fontSize:12,color:SCOL[s]||"#64748b",fontWeight:700}}>{s}</span>
                          <span style={{fontSize:11,color:"#475569"}}>{c}</span>
                        </div>
                        <div className="pbar">
                          <div className="pfill" style={{width:`${(c/notes.length)*100}%`,background:SCOL[s]||"#64748b"}}/>
                        </div>
                        <p style={{fontSize:11,color:"#475569",marginTop:6}}>{words.toLocaleString()} words</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* ── Subjects ── */}
          {dTab==="subjects"&&(
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(280px,1fr))",gap:14}}>
              {usedSubs.map(([s,c])=>{
                const sNotes=notes.filter(n=>n.subject===s);
                const words=sNotes.reduce((a,n)=>a+(n.wordCount||0),0);
                return (
                  <div key={s} style={{background:"rgba(255,255,255,.03)",border:"1px solid rgba(255,255,255,.07)",borderTop:`3px solid ${SCOL[s]||"#64748b"}`,borderRadius:12,padding:18,cursor:"pointer"}}
                    onClick={()=>{setFilterSub(s);navigateTo("notes");}}>
                    <div style={{display:"flex",justifyContent:"space-between",marginBottom:12}}>
                      <p style={{fontSize:14,fontWeight:700,color:SCOL[s]||"#94a3b8"}}>{s}</p>
                      <span style={{fontSize:11,background:`${SCOL[s]||"#64748b"}22`,color:SCOL[s]||"#64748b",padding:"2px 8px",borderRadius:20,fontWeight:600}}>{c} notes</span>
                    </div>
                    <p style={{fontSize:12,color:"#475569",marginBottom:10}}>{words.toLocaleString()} words total</p>
                    <div style={{display:"flex",flexWrap:"wrap",gap:5}}>
                      {sNotes.slice(0,3).map(n=>(
                        <span key={n.id} onClick={e=>{e.stopPropagation();setActiveId(n.id);navigateTo("notes");}}
                          style={{fontSize:11,color:"#64748b",background:"rgba(255,255,255,.04)",padding:"3px 8px",borderRadius:6,cursor:"pointer"}}>
                          {n.title.length>20?n.title.slice(0,18)+"…":n.title}
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* ── Activity ── */}
          {dTab==="activity"&&(
            <div style={{background:"rgba(255,255,255,.03)",border:"1px solid rgba(255,255,255,.07)",borderRadius:14,padding:20}}>
              <p style={{fontSize:14,fontWeight:600,marginBottom:16}}>All Notes — Activity Feed</p>
              {[...notes].sort((a,b)=>b.updated-a.updated).map(n=>(
                <div key={n.id} onClick={()=>{setActiveId(n.id);navigateTo("notes");}}
                  style={{display:"flex",alignItems:"center",gap:12,padding:"11px 0",borderBottom:"1px solid rgba(255,255,255,.04)",cursor:"pointer"}}>
                  <div style={{width:36,height:36,borderRadius:9,background:`${n.color}22`,border:`1px solid ${n.color}44`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:16,flexShrink:0}}>📝</div>
                  <div style={{flex:1,minWidth:0}}>
                    <p style={{fontSize:13,fontWeight:600,color:"#e2e8f0",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{n.title}</p>
                    <p style={{fontSize:11,color:"#475569"}}>{n.subject} · {n.wordCount||0} words · {fmtDate(n.updated)}</p>
                  </div>
                  <div style={{display:"flex",flexWrap:"wrap",gap:4,maxWidth:130,justifyContent:"flex-end"}}>
                    {n.tags.slice(0,2).map(t=><Tag key={t} label={t}/>)}
                  </div>
                  <div style={{display:"flex",gap:7,flexShrink:0}}>
                    <button className="btn tbtn" onClick={e=>{e.stopPropagation();setFlowchartNote(n);}} style={{fontSize:11,padding:"4px 8px"}}>📊</button>
                    <button className="btn tbtn" onClick={e=>{e.stopPropagation();setEditingNote(n);}} style={{fontSize:11,padding:"4px 8px"}}>✏️</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  };

  // ── TODO VIEW ──────────────────────────────────────────────
  const TodoView = () => {
    const PC={high:"#f87171",medium:"#fbbf24",low:"#34d399"};
    const pend=todos.filter(t=>!t.done);
    const done=todos.filter(t=>t.done);
    return (
      <div style={{flex:1,overflowY:"auto",padding:24,background:"#0d0d1a"}}>
        <div style={{maxWidth:700,margin:"0 auto"}}>
          <h2 style={{fontSize:20,fontWeight:700,marginBottom:20}}>✅ To-Do List</h2>
          <div style={{display:"flex",gap:8,marginBottom:24}}>
            <input type="text" value={newTodo} onChange={e=>setNewTodo(e.target.value)} onKeyDown={e=>e.key==="Enter"&&addTodo()}
              style={{flex:1,height:42,paddingLeft:14,paddingRight:14,fontSize:14,background:"rgba(255,255,255,.05)",border:"1px solid rgba(255,255,255,.09)",borderRadius:9,color:"#e2e8f0",outline:"none"}}
              placeholder="Add new task… press Enter"/>
            <select value={todoPri} onChange={e=>setTodoPri(e.target.value)} className="fl-sel" style={{height:42,padding:"0 10px",fontSize:13}}>
              <option value="high">🔴 High</option>
              <option value="medium">🟡 Medium</option>
              <option value="low">🟢 Low</option>
            </select>
            <button className="btn btn-primary" onClick={addTodo} style={{padding:"0 20px",height:42,fontSize:13}}>Add</button>
          </div>

          {pend.length>0&&<>
            <p style={{fontSize:11,fontWeight:700,color:"#1e2a3a",marginBottom:10,letterSpacing:1,textTransform:"uppercase"}}>Pending — {pend.length}</p>
            {pend.map(t=>(
              <div key={t.id} className="fade-in" style={{display:"flex",alignItems:"center",gap:12,padding:"12px 16px",background:"rgba(255,255,255,.03)",border:"1px solid rgba(255,255,255,.07)",borderRadius:10,marginBottom:8}}>
                <div onClick={()=>setTodos(prev=>prev.map(x=>x.id===t.id?{...x,done:true}:x))}
                  style={{width:20,height:20,borderRadius:"50%",border:`2px solid ${PC[t.priority]}`,cursor:"pointer",flexShrink:0,transition:"background .15s"}}/>
                <span style={{flex:1,fontSize:14,color:"#e2e8f0"}}>{t.text}</span>
                <span style={{fontSize:10,padding:"2px 8px",borderRadius:20,background:PC[t.priority]+"22",color:PC[t.priority],fontWeight:600,textTransform:"uppercase"}}>{t.priority}</span>
                <button className="btn" onClick={()=>setTodos(prev=>prev.filter(x=>x.id!==t.id))} style={{background:"none",color:"#475569",fontSize:18,padding:"0 4px"}}>×</button>
              </div>
            ))}
          </>}

          {done.length>0&&<>
            <p style={{fontSize:11,fontWeight:700,color:"#1e2a3a",margin:"20px 0 10px",letterSpacing:1,textTransform:"uppercase"}}>Completed — {done.length}</p>
            {done.map(t=>(
              <div key={t.id} style={{display:"flex",alignItems:"center",gap:12,padding:"10px 16px",background:"rgba(255,255,255,.02)",borderRadius:10,marginBottom:6,opacity:.5}}>
                <div onClick={()=>setTodos(prev=>prev.map(x=>x.id===t.id?{...x,done:false}:x))}
                  style={{width:20,height:20,borderRadius:"50%",background:"#34d399",display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,color:"#000",fontWeight:700,cursor:"pointer",flexShrink:0}}>✓</div>
                <span style={{flex:1,fontSize:14,color:"#475569",textDecoration:"line-through"}}>{t.text}</span>
                <button className="btn" onClick={()=>setTodos(prev=>prev.filter(x=>x.id!==t.id))} style={{background:"none",color:"#334155",fontSize:18,padding:"0 4px"}}>×</button>
              </div>
            ))}
            <button className="btn btn-danger" onClick={()=>setTodos(prev=>prev.filter(t=>!t.done))} style={{marginTop:8,padding:"7px 14px",fontSize:12}}>Clear Completed</button>
          </>}

          {todos.length===0&&<div style={{textAlign:"center",padding:60,color:"#334155"}}><div style={{fontSize:48,marginBottom:12}}>🎉</div><p>No tasks yet!</p></div>}
        </div>
      </div>
    );
  };

  // ── TRASH VIEW ─────────────────────────────────────────────
  const TrashView = () => (
    <div style={{flex:1,overflowY:"auto",padding:24,background:"#0d0d1a"}}>
      <div style={{maxWidth:700,margin:"0 auto"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20}}>
          <h2 style={{fontSize:20,fontWeight:700}}>🗑️ Trash</h2>
          {trash.length>0&&<button className="btn btn-danger" onClick={()=>setTrash([])} style={{padding:"7px 14px",fontSize:12}}>Empty Trash</button>}
        </div>
        {trash.length===0
          ? <div style={{textAlign:"center",padding:60,color:"#334155"}}><div style={{fontSize:48,marginBottom:12}}>🧹</div><p>Trash is empty</p></div>
          : trash.map(n=>(
            <div key={n.id} className="fade-in" style={{display:"flex",alignItems:"center",gap:12,padding:"14px 16px",background:"rgba(255,255,255,.03)",border:"1px solid rgba(255,255,255,.07)",borderRadius:10,marginBottom:8}}>
              <div style={{width:3,height:36,borderRadius:2,background:n.color,flexShrink:0}}/>
              <div style={{flex:1}}>
                <p style={{fontSize:13,fontWeight:600,color:"#94a3b8"}}>{n.title}</p>
                <p style={{fontSize:11,color:"#334155"}}>{n.subject} · Deleted {fmtDate(n.deletedAt)}</p>
              </div>
              <button className="btn btn-ghost" onClick={()=>restoreNote(n.id)} style={{padding:"6px 12px",fontSize:12}}>↩ Restore</button>
              <button className="btn btn-danger" onClick={()=>setTrash(prev=>prev.filter(x=>x.id!==n.id))} style={{padding:"6px 12px",fontSize:12}}>Delete</button>
            </div>
          ))
        }
      </div>
    </div>
  );

  // ── LOGOUT MODAL ───────────────────────────────────────────
  const LogoutModal = () => (
    <div className="modal-bg" onClick={()=>setShowLogout(false)}>
      <div className="modal" onClick={e=>e.stopPropagation()} style={{maxWidth:360,textAlign:"center"}}>
        <div style={{fontSize:44,marginBottom:14}}>👋</div>
        <h3 style={{fontSize:17,fontWeight:700,marginBottom:8}}>Sign out of Fluorite?</h3>
        <p style={{fontSize:14,color:"#475569",marginBottom:20}}>Your notes are saved and will be here when you return.</p>
        <div style={{display:"flex",gap:10}}>
          <button className="btn btn-ghost" onClick={()=>setShowLogout(false)} style={{flex:1,padding:"11px",fontSize:14}}>Cancel</button>
          <button className="btn btn-primary" onClick={()=>{
            localStorage.removeItem("fl_session");
            onLogout();
          }} style={{flex:1,padding:"11px",fontSize:14,background:"linear-gradient(135deg,#f87171,#ef4444)"}}>🚪 Sign Out</button>
        </div>
      </div>
    </div>
  );

  // ── PROFILE MODAL ──────────────────────────────────────────
  const ProfileModal = () => {
    const statItems = [
      { label:"Total Notes", value:notes.length, icon:"📝" },
      { label:"Total Words", value:totalWords.toLocaleString(), icon:"📖" },
      { label:"Tasks Done",  value:`${doneTodos}/${todos.length}`, icon:"✅" },
      { label:"Subjects",    value:Object.values(subCounts).filter(v=>v>0).length, icon:"🎓" },
      { label:"Pinned",      value:notes.filter(n=>n.pinned).length, icon:"📌" },
      { label:"In Trash",    value:trash.length, icon:"🗑️" },
    ];
    return (
      <div className="modal-bg" onClick={()=>setShowProfile(false)}>
        <div className="modal" onClick={e=>e.stopPropagation()} style={{maxWidth:440}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20}}>
            <h3 style={{fontSize:17,fontWeight:700}}>👤 My Profile</h3>
            <button className="btn btn-ghost" onClick={()=>setShowProfile(false)} style={{padding:"6px 12px",fontSize:12}}>✕</button>
          </div>
          {/* Avatar + info */}
          <div style={{display:"flex",alignItems:"center",gap:16,padding:"16px",background:"rgba(92,79,214,.1)",borderRadius:14,marginBottom:20,border:"1px solid rgba(92,79,214,.2)"}}>
            <div style={{width:56,height:56,borderRadius:"50%",background:"linear-gradient(135deg,#5c4fd6,#8472f5)",display:"flex",alignItems:"center",justifyContent:"center",fontWeight:800,fontSize:22,color:"#fff",flexShrink:0,boxShadow:"0 4px 14px rgba(92,79,214,.5)"}}>{user.avatar}</div>
            <div>
              <p style={{fontSize:16,fontWeight:700,color:"#f1f5f9"}}>{user.name}</p>
              <p style={{fontSize:13,color:"#7c6df0",marginTop:2}}>{user.email}</p>
              <span style={{display:"inline-block",marginTop:6,fontSize:11,padding:"2px 10px",borderRadius:20,background:"rgba(92,79,214,.2)",color:"#a89ff5",fontWeight:600,textTransform:"capitalize"}}>🎓 {user.role}</span>
            </div>
          </div>
          {/* Stats grid */}
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:10,marginBottom:20}}>
            {statItems.map(s=>(
              <div key={s.label} style={{background:"rgba(255,255,255,.04)",border:"1px solid rgba(255,255,255,.07)",borderRadius:10,padding:"12px 10px",textAlign:"center"}}>
                <div style={{fontSize:20,marginBottom:4}}>{s.icon}</div>
                <div style={{fontSize:18,fontWeight:700,color:"#f1f5f9"}}>{s.value}</div>
                <div style={{fontSize:10,color:"#475569",marginTop:2}}>{s.label}</div>
              </div>
            ))}
          </div>
          {/* Progress bar */}
          <div style={{marginBottom:16}}>
            <div style={{display:"flex",justifyContent:"space-between",fontSize:12,color:"#64748b",marginBottom:6}}>
              <span>Task completion</span><span style={{color:"#a89ff5",fontWeight:600}}>{progress}%</span>
            </div>
            <div className="pbar"><div className="pfill" style={{width:`${progress}%`,background:"linear-gradient(90deg,#5c4fd6,#8472f5)"}}/></div>
          </div>
          <button className="btn btn-danger" onClick={()=>{setShowProfile(false);setShowLogout(true);}} style={{width:"100%",padding:"11px",fontSize:14}}>🚪 Sign Out</button>
        </div>
      </div>
    );
  };

  // ── SHORTCUTS MODAL ────────────────────────────────────────
  const ShortcutsModal = () => {
    const shortcuts = [
      {key:"Ctrl + N", desc:"New note"},
      {key:"Ctrl + K", desc:"Go to Notes"},
      {key:"Ctrl + D", desc:"Go to Dashboard"},
      {key:"Ctrl + T", desc:"Go to To-Do"},
      {key:"Ctrl + /", desc:"Show shortcuts"},
      {key:"Esc",      desc:"Close any modal"},
      {key:"← Back",   desc:"Navigate back (sidebar button)"},
    ];
    return (
      <div className="modal-bg" onClick={()=>setShowShortcuts(false)}>
        <div className="modal" onClick={e=>e.stopPropagation()} style={{maxWidth:380}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20}}>
            <h3 style={{fontSize:17,fontWeight:700}}>⌨️ Keyboard Shortcuts</h3>
            <button className="btn btn-ghost" onClick={()=>setShowShortcuts(false)} style={{padding:"6px 12px",fontSize:12}}>✕</button>
          </div>
          {shortcuts.map(s=>(
            <div key={s.key} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"10px 0",borderBottom:"1px solid rgba(255,255,255,.05)"}}>
              <span style={{fontSize:13,color:"#94a3b8"}}>{s.desc}</span>
              <kbd style={{background:"rgba(255,255,255,.08)",border:"1px solid rgba(255,255,255,.15)",borderRadius:6,padding:"3px 10px",fontSize:11,color:"#a89ff5",fontFamily:"monospace",fontWeight:600}}>{s.key}</kbd>
            </div>
          ))}
        </div>
      </div>
    );
  };

  // ── TOAST ──────────────────────────────────────────────────
  const Toast = () => {
    if (!toast) return null;
    const col = toast.type==="info" ? "#3b82f6" : toast.type==="error" ? "#f87171" : "#34d399";
    return (
      <div style={{position:"fixed",bottom:28,right:28,zIndex:999,background:"#13131f",border:`1px solid ${col}44`,borderRadius:12,padding:"12px 18px",fontSize:13,fontWeight:500,color:"#f1f5f9",boxShadow:"0 8px 32px rgba(0,0,0,.6)",display:"flex",alignItems:"center",gap:10,animation:"fadeIn .2s ease"}}>
        <span style={{width:8,height:8,borderRadius:"50%",background:col,flexShrink:0}}/>
        {toast.msg}
      </div>
    );
  };

  // ── MAIN RENDER ────────────────────────────────────────────
  return (
    <div style={{display:"flex",width:"100vw",height:"100vh",overflow:"hidden"}}
      onClick={()=>setShowUserMenu(false)}>
      <Sidebar/>
      <div style={{flex:1,display:"flex",overflow:"hidden",minWidth:0}}>
        {view==="notes"&&<><NotesList/><NoteDetail/></>}
        {view==="dashboard"&&<Dashboard/>}
        {view==="todo"&&<TodoView/>}
        {view==="trash"&&<TrashView/>}
      </div>

      {/* Modals */}
      {showNewNote           && <NewNoteModal onSave={saveNote} onClose={()=>setShowNewNote(false)}/>}
      {editingNote           && <NewNoteModal onSave={saveNote} onClose={()=>setEditingNote(null)} editNote={editingNote}/>}
      {flowchartNote         && <NoteFlowchart note={flowchartNote} onClose={()=>setFlowchartNote(null)}/>}
      {showLogout            && <LogoutModal/>}
      {showProfile           && <ProfileModal/>}
      {showShortcuts         && <ShortcutsModal/>}

      {/* Toast notification */}
      <Toast/>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════
//  ROOT — session management & routing
// ══════════════════════════════════════════════════════════════
export default function Fluorite() {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem("fl_session")); } catch { return null; }
  });
  return (
    <>
      <style>{CSS}</style>
      {user
        ? <MainApp user={user} onLogout={()=>{ setUser(null); localStorage.removeItem("fl_session"); }}/>
        : <LoginPage onLogin={u => setUser(u)}/>
      }
    </>
  );
}
