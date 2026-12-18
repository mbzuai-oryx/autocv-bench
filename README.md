<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/mbzuai_white.svg">
    <img src="assets/mbzuai.svg" alt="MBZUAI" height="56">
  </picture>
</p>

<p align="center">
  <img src="assets/wordmark.png" alt="AutoCV-Bench" height="68">
</p>

<h3 align="center">Can Frontier Models Autonomously Solve Computer Vision Problems?</h3>

<p align="center">
    <img src="https://i.imgur.com/waxVImv.png" alt="Oryx">
</p>

<p align="center">
  <a href="https://hanoonar.github.io/hanoonaR/">Hanoona Rasheed</a><sup>1</sup>, <a href="https://scholar.google.com/citations?user=GJp0keYAAAAJ&hl=en">Mohammed Irfan Kurpath</a><sup>1</sup>, Mohamed Atef Abouelhadid<sup>1</sup>, Ankan Deria<sup>1</sup>, Diaa Addeen Abuhani<sup>1</sup>,<br>
  Mazen Hany<sup>1</sup>, Jaseel Muhammad<sup>1</sup>, Fadillah Adamsyah Maani<sup>1</sup>, Md Haider Zama<sup>1</sup>, <a href="https://amazingren.github.io/">Bin Ren</a><sup>1</sup>,<br>
  <a href="https://www.crcv.ucf.edu/person/mubarak-shah/">Mubarak Shah</a><sup>2</sup>, <a href="https://faculty.ucmerced.edu/mhyang/">Ming-Hsuan Yang</a><sup>3</sup>, <a href="https://scholar.google.com/citations?hl=en&user=bZ3YBRcAAAAJ">Hisham Cholakkal</a><sup>1</sup>, <a href="https://sites.google.com/view/fahadkhans/home">Fahad Shahbaz Khan</a><sup>1,4</sup>, <a href="https://salman-h-khan.github.io/">Salman Khan</a><sup>1,4</sup>
</p>

<p align="center">
  <sup>1</sup>Mohamed bin Zayed University of Artificial Intelligence &nbsp;&nbsp; <sup>2</sup>University of Central Florida<br>
  <sup>3</sup>University of California, Merced &nbsp;&nbsp; <sup>4</sup>Apertix
</p>

<p align="center">
  <a href="https://arxiv.org/abs/2612.29408"><img src="https://img.shields.io/badge/arXiv-Paper-B31B1B?style=for-the-badge&logo=arxiv&logoColor=white" alt="Paper"></a>
  <a href="https://mbzuai-oryx.github.io/autocv-bench/"><img src="https://img.shields.io/badge/Project-Page-E2691B?style=for-the-badge&logo=googlechrome&logoColor=white" alt="Project Page"></a>
  <a href="#news"><img src="https://img.shields.io/badge/Code_%26_Benchmark-Coming_Soon-D23F6A?style=for-the-badge&logo=github&logoColor=white" alt="Code and Benchmark: Coming Soon"></a>
</p>

## News

**🔥 [Dec 2026]**

- [x] 📄 **Paper and project page are out!** [Explore the problems, findings and results](https://mbzuai-oryx.github.io/autocv-bench/)
- [ ] 🚀 **Code and benchmark are coming soon.** Watch this repository for the release.

## Overview

<p align="center">
  <img src="assets/teaser.png" alt="From direct visual inference to autonomous computer vision engineering" width="100%">
</p>

**From direct visual inference to autonomous computer vision engineering.** Instead of using frontier models as predictors, AutoCV-Bench asks them to build deployable vision systems. Each model works either end to end as an **Independent CV Agent** or as a **CV Expert** that plans for a coding agent, and uses its own vision to inspect data, audit predictions and refine the pipeline.

<table align="center">
  <tr>
    <td align="center"><h3>46</h3>CV Problems</td>
    <td align="center"><h3>77</h3>Public Datasets</td>
    <td align="center"><h3>8</h3>Task Categories</td>
    <td align="center"><h3>6</h3>Domains</td>
    <td align="center"><h3>4</h3>Frontier Models</td>
  </tr>
</table>

Every problem comes with a human expert reference solution, a domain-standard metric and a fixed compute budget.

## Key Findings

- 🏆 **Strong Vision Solutions:** Frontier models match or exceed the human expert reference on average for training-free pipelines, custom model design and single-model adaptation.
- 🔀 **The Best Model Depends on the Setting:** Claude Fable 5.2 leads as an Independent CV Agent; Gemini 4 Neon leads as a CV Expert.
- 🤝 **Same Quality at 59% Lower Cost:** Delegating implementation to a coding agent keeps the score (68.9 → 69.5) at 59% lower cost.
- 👁️ **Vision Helps Improve Vision:** Models act as visual auditors of their own pipelines, catching missed objects, faulty masks and label noise that metrics hide.
- 🧭 **Adaptation, Not Model Selection:** 75% of lower-performing runs still pick a suitable specialist model; strong solutions differ in how they adapt it.
- ⛰️ **Hardest Problems:** Hidden test-time shift, noisy labels and trained multi-stage pipelines.

## Research Series

| Question | Work |
|---|---|
| Which computer vision problems can frontier models solve directly? | [Hard Vision, Easy Vision](https://github.com/mbzuai-oryx/frontier-vision) |
| Can frontier models autonomously build vision systems to solve these problems? | **AutoCV-Bench** (this work) |
| Can a dedicated harness make frontier models better CV engineers? | CV-Scientist (coming soon) |

## Citation

If you find this work useful, please cite:

```bibtex
@article{rasheed2026autocvbench,
  title   = {AutoCV-Bench: Can Frontier Models Autonomously Solve Computer Vision Problems?},
  author  = {Rasheed, Hanoona and Kurpath, Mohammed Irfan and Abouelhadid, Mohamed Atef and
             Deria, Ankan and Abuhani, Diaa Addeen and Hany, Mazen and Muhammad, Jaseel and
             Maani, Fadillah Adamsyah and Zama, Md Haider and Ren, Bin and Shah, Mubarak and
             Yang, Ming-Hsuan and Cholakkal, Hisham and Khan, Fahad Shahbaz and Khan, Salman},
  journal = {arXiv preprint arXiv:2612.29408},
  year    = {2026}
}
```
