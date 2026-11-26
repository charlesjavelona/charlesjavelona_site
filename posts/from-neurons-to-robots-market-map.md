---
title: "From Neurons to Robots: Market Map"
date: 2026-11-25
tag: robotics
---

*Snapshot: November 2026. Every claim checked against its source on Nov 25, 2026.*

A robot can now call three kinds of "brain": GPU models, neuromorphic chips that spike like neurons, and living neurons in a lab. In November 2026, OpenMind's humanoid Iris started using all three. This map shows who supplies each layer, and who actually has customers.

## The short version

- Today, robots run on GPU models. That's what works.
- Neuromorphic chips are cheap and run on the robot. Good for always-on sensing.
- Living neurons can be rented, but they sit in a lab, so they're only fit for slow decisions.
- Few robot makers have real customers yet. Agility and Figure do; Tesla and 1X don't yet.

## The map

Top is the finished robot, bottom is raw materials. Each layer is built on the one below it.

### Robots: who has customers

| Company | Status | Evidence |
|---------|--------|----------|
| Agility (Digit) | ✅ Customers | Multi-year commercial agreement with GXO since June 2024; 100,000+ totes moved. $300M+ in multi-year orders, subject to contractual milestones |
| Figure AI | ✅ Customers | At BMW, Figure 02 supported production of 30,000+ X3s over about ten months (BMW calls it both a pilot and a deployment) |
| UBTech (Walker S2) | ✅ Customers (self-reported) | Walker-series orders over 800M yuan since early 2025 |
| Unitree | ✅ Customers | Public revenue: 420M yuan in Q1 2026, mostly from research and education |
| Apptronik (Apollo) | 🧪 Pilot | Completed a pilot with GXO, then signed a letter of intent for robots-as-a-service |
| Boston Dynamics (Atlas) | 🧪 Pilot | All 2026 units committed to Hyundai (its majority owner) and Google DeepMind; outside customers planned for early 2027 |
| 1X (NEO) | 📦 Orders only | Sold out first-year capacity (10,000+ units) in five days; no customer deliveries yet |
| Tesla (Optimus) | 📦 Orders only | Early production; deliveries to other companies expected around the end of 2027 |
| OpenMind (Iris) | 🎬 Demo | Humanoid linked remotely to human neurons from an Australian and a Swiss company. Disclosed Nov 13, 2026 |

*▲ controlled by*

### Harness: the robot's operating system

| Name | What it does |
|------|--------------|
| OM1 (OpenMind) | Open-source, hardware-agnostic robot OS; compares itself to Android |
| ROS 2 | Standard robot middleware |
| NVIDIA Isaac | Simulation and perception tools |
| LeRobot (Hugging Face) | Open models and datasets for robot arms |
| MoIRA, RouterVLA, RoboRouter | Research routers that pick which model handles each task |

Nothing routes between GPU, neuromorphic and biological brains yet.

*▲ runs*

### Models: the brains

| Model | Type | Notes |
|-------|------|-------|
| π0.7 (Physical Intelligence) | GPU | Pi API beta: fine-tune and cloud-hosted inference |
| Gemini Robotics 2 (Google DeepMind) | GPU | VLA with whole-body humanoid control (Jul 30, 2026). ER 2 on Google AI Studio; VLA and On-Device models for early-access partners |
| GR00T N-series (NVIDIA) | GPU | Open humanoid models |
| OpenVLA, Octo | GPU | Open source |
| snnTorch, Norse | Neuromorphic | Free spiking-network libraries |
| Lava (Intel) | Neuromorphic | Open source (BSD-3), but archived May 13, 2026; no longer maintained by Intel |
| CL API (Cortical Labs) | Biological | Real-time, sub-millisecond closed-loop interface to live neurons |
| TBC video model | Biological (R&D) | Video model with a software layer derived from measurements of living neurons; planned for AWS Trainium. 5x faster / 80% cheaper is TBC's own claim, not independently verified |

*▲ run on*

### Compute: where brains run

| Platform | Type | Cost |
|----------|------|------|
| Cortical Cloud | Biological | $300/week; CL1 $35K to buy (reported Jun 2025; no price on vendor site). Sign-up; ~1 week prep per job |
| FinalSpark | Biological | "Contact for pricing" (was $500/user/month for academics, Aug 2024) |
| BrainChip AKD1500 | Neuromorphic | $129 card / $1,295 kit (Nov 2026) |
| BrainChip Akida Cloud | Neuromorphic | $4,995/week; free one-day test drive (Aug 2025) |
| Intel Loihi (INRC) | Neuromorphic | Free for qualified research groups |
| SpiNNcloud | Neuromorphic | Pricing not public |
| NVIDIA Jetson Thor | GPU | On-robot computer used by Agility, Boston Dynamics, Figure and others |

*▲ assembled from*

### Sourcing: the parts you buy

Everything you'd need to build or test a robot brain. Prices are list prices on the date shown.

| Part | What to buy | Price | Where |
|------|-------------|-------|-------|
| Robot body | Unitree G1 humanoid | From $13,500 direct (Jul 2026); research versions cost much more | unitree.com |
| Robot hands | Inspire RH56DFX dexterous hand | $9,768 each (2026) | RobotShop |
| Depth camera | Orbbec Gemini 335L | $359 | Orbbec store |
| Event camera (neuromorphic vision) | Prophesee Metavision EVK4 HD | €5,000 | Prophesee shop |
| Joints | Planetary roller screws (Rollvis/GSA) | $1,350–2,700 per screw; Chinese makers about half | Direct from makers |
| GPU brain | NVIDIA Jetson AGX Thor Developer Kit | $3,499 | Arrow, Newegg |
| Neuromorphic brain | BrainChip Akida AKD1500 | $129 card / $1,295 kit with Raspberry Pi 5 (Nov 2026) | BrainChip |
| Living neurons | Cortical Cloud | $300/week (reported Jun 2025) | corticallabs.com |
| Robot AI model | π0.7 via Pi API, Gemini Robotics ER 2, or OpenVLA | Waitlist / Google AI Studio / free | Physical Intelligence, Google, Hugging Face |

*▲ made by*

### Supply chain: magnets, gearboxes, chip fabs

Sourcing is what you buy. Supply chain is who makes it, and where the bottlenecks are.

| Part | Who makes it | Why it matters |
|------|--------------|----------------|
| Magnets in every motor | China makes an estimated 94% of the world's sintered rare-earth magnets (figure cited by AI Business, Aug 2026) | The tightest constraint on humanoid production. A humanoid needs about 3.5–4 kg of these magnets |
| Gearboxes and roller screws | Harmonic Drive (Japan), Rollvis/GSA (Switzerland), plus fast-growing Chinese makers | Reducers and roller screws are about a third of a humanoid's parts cost (J.P. Morgan estimate, Apr 2025) |
| GPU chips (Jetson Thor) | NVIDIA Blackwell, made by TSMC, including in Arizona | Dev kits list China as country of origin |
| Neuromorphic chips | GlobalFoundries 22FDX (SpiNNaker 2) and 22nm FD-SOI (Akida AKD1500); Intel 4 (Loihi 2) | |
| Living neurons | Cortical Labs and FinalSpark grow their own; Cortical's CL1 keeps them alive with a fluid modelled on cerebrospinal fluid, topped up daily | Electrode-array and stem-cell suppliers not yet verified |

## Which brain for which job

| Job | Time to decide | Best fit today |
|-----|----------------|----------------|
| Balance, emergency stop | milliseconds | Simple controller on the robot |
| Always-on sensing | tens of ms | Neuromorphic chip on the robot |
| Grabbing objects | ~100 ms | GPU model on the robot |
| Planning, talking | seconds | GPU model in the cloud |
| Mood, social cues | seconds | Living neurons (experimental, like Iris) |

Living neurons react in under a millisecond, but they sit in a lab far from the robot, so every call waits on the network. Times are rules of thumb, not measurements.

## How this was made

- **Sources:** company pages, press releases, papers and news, one layer at a time. Vendor sources first.
- **Checking:** every source was opened and read against the claim it supports. Prices keep the date they were reported.
- **No invented numbers:** nothing here is simulated or estimated. No one has published a benchmark of these brains controlling a robot.

### What the check corrected

| Claim before | What the source actually says |
|--------------|-------------------------------|
| RoboRouter paper withdrawn | Not withdrawn; v4, June 2026 |
| Lava is a maintained Loihi framework | Archived May 13, 2026 |
| FinalSpark costs $500/month | Now "Contact for pricing"; $500 was from 2024 |
| Cortical Cloud $300/week | Reported June 2025; no price on vendor site |
| TBC's model came "from rat neurons" | Press release says only "real neurons" |
| Tesla ships to outside customers in about a year | Expected around the end of 2027 |
