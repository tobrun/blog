---
title: "Spec-Driven Development Is Dead. Here's How I Work Now."
description: "Why I'm moving away from spec-driven development and handing more autonomy over to AI coding agents. Introducing Orchestrate, my new approach to agentic software engineering with less guidance and a stronger focus on verification."
pubDate: 2026-12-14
tags: ['ai-engineer', 'workflow', 'spec-driven-development']
heroImage: ./hero.png
heroImageAlt: 'AI generated hero image of archiving an old way of working and showing the new way of working'
---

I'm moving away from spec-driven development. Models improve, harnesses change and so is the way I work.

Going back a year, a lot of early adopters of AI engineering were experimenting with building their own spec-driven development workflows. Others were adopting one of the more popular frameworks out there ([obra/superpowers](https://github.com/obra/superpowers), [addyosmani/agentskills](https://github.com/addyosmani/agent-skills), [mattpocock/skills](https://github.com/mattpocock/skills), etc.) . I personally spent a lot of time building my own called [tobrun/workflow](https://github.com/tobrun/workflow).

What I've been noticing lately is that a lot of the skills I've created over time are no longer needed. In some cases, it's just burning tokens by being overly descriptive about how the AI should operate. This is also aligned with what Anthropic recently shared in their blog post on [unhobbling agent harnesses](https://claude.dev/blog/unhobbling-agent-harnesses/).

This has led me to archive my old repository and start over with a new one called [Orchestrate](https://github.com/tobrun/orchestrate). The goal is to retain what I still value about my previous setup while providing more autonomy to the model.

## **How spec-driven development evolved for me**

When I initially started adopting spec-driven development, I was committing all of the specifications I was developing. The idea was that these specifications would become an integral part of the documentation of the project. It didn't take me that long to notice that this wasn't effective. Specs drift, specs rot, and over time you end up with a collection of Markdown files that no longer align with how your software works.

I continued to use Markdown files for planning but stopped committing them to the codebase. What I did start committing, thanks to Ryan Day, was two different files: `decisions.md` and `contracts.md`.

Over time, I've experimented with a variety of other files, including `architecture.md`, `boundaries.md,`etc. but these two files stood out the most and are the ones I still retain in my new way of working.

### **Keeping track of decisions**

One of the most valuable things from my spec-driven development is the concept of maintaining a ledger of decisions. My `decisions.md` file tracks the decisions that have been made throughout the project, both by myself during planning and by the AI during implementation.

The value of this shows when I'm introducing new requirements to a project. If one of my new requirements conflicts with a previously made decision, the AI has the context to call this out. We can then either revisit the original decision or reconsider the new requirement.

More recently, I've also started introducing relationships between decisions. When we invalidate a previously made decision, we can then cascade through related decisions and evaluate whether those are still valid.

I find this useful for maintaining cohesion across a project, especially now that I'm handing decision-making more over to the AI.

### **Moving from contracts to custom linters**

The second concept I've retained is that of contracts, although the way I'm implementing them has changed quite a bit. Initially, I maintained a `contracts.md` file that described architectural requirements in natural language. This could be something like a module not being allowed to communicate directly with another module, or enforcing that a type of functionality is implemented across multiple layers of the application in a structured fashion.

More recently, I've started moving away from describing these contracts in Markdown and instead implementing them through custom static code analysis tools.

Now that code has become cheap with AI, building a custom linter for your own project has become feasible. Previously, I wouldn't have considered investing the time to build domain or project specific tooling to enforce architectural requirements.

The additional benefit is that I'm no longer relying on an LLM jude to evaluate correctness, I can now enforce these contracts through deterministic tooling.

## **Introducing Orchestrate**

My old workflow went through quite a few iterations. At one point, I had individual skills for scoping, building, verifying and shipping. At another point, I even had a skill called YOLO that would just autonomously execute the whole workflow. With Orchestrate, the way skills are used and the amount of instructions they have, it's quite different.

### **Scaffolding a project**

Something I've increasingly come to value is investing time upfront in properly setting up a project.

This includes defining the different modules of an application, how data flows through the system, how the different layers interact with one another, and, equally importantly, how the application can be verified. For this, I've introduced a skill called `scaffold`. It can be used both for greenfield projects, where it walks me through setting up a new project, and for brownfield projects, where it evaluates an existing codebase.

This is also the only skill where I still heavily rely on the interview pattern. With my previous spec-driven development workflow, I would go through an interview for pretty much every feature I was developing. While it made sure I was in the loop, it was both a time sync but also mentally draining.

Nowadays, I find that the models are sufficiently capable of making these decisions on their own. I'd rather invest my time in making sure the foundations of a project are correct than be interviewed every time I'm introducing a new feature.

### **Keeping my main agent free of work**

One of the changes I've made to how I interact with coding agents over the last couple of months is that I no longer want my main agent to be doing all the work.

This is what the `orchestrate` skill is responsible for. The main agent is not allowed to explore the codebase, to research or make any changes to files. For all of these, it needs to leverage subagents.

The main reason for doing this is that I want to be able to continue interacting with my main agent while work is ongoing. While a subagent is implementing a feature, I can already start discussing another feature, ask questions about the architecture or refining other parts of the project.

While this isn't necessarily the most token-efficient way of operating, it does allow me to get more work done in parallel and it removes some of the mental overhead because you don't need to manage a bunch of independent coding sessions.

Under the hood, the orchestrator uses a couple of other skills.

### **Scoping and implementation**

The `scope` skill is essentially my own version of a planning mode. One of the main differences compared to my previous workflow is that it no longer goes through an interview process.

I'm letting the model make decisions on its own and produce a plan for the implementation. Those decisions are still being captured in `decisions.md`. I still want to be informed about the decisions that were made, but I don't need to be involved in making them all.

Once the scoping is done and plan approved, the orchestrator spins up another subagent to do the actual implementation.

### **Verification**

Verification is probably the part of agentic software engineering I care most about. As I'm handing more autonomy over to the model, I also want to make sure that I can retain the same level of trust in what it produces.

The `verify` skill includes a variety of verification techniques, ranging from more traditional testing approaches to mutation testing and the custom static code analysis tools I alluded to earlier.

What I'm deliberately trying to avoid here is defining a fixed set of verification steps that the AI needs to go through for every change. Depending on the type of change being made, some verification techniques are going to be a lot more valuable than others. CI will act as my ultimate safeguard against any regressions that the AI might not have verified about his own flow.

I want AI to know about the different techniques it can use, but ultimately leave it up to the model to decide how it can best verify its own work and iterate on its implementation based on the results.

### **Publishing**

The last skill in my agentic loop is called `publish`. This skill is responsible for creating the pull request and providing me with tangible proof that the feature has been properly implemented.

I've been experimenting in changing the way I consume pull requests. Instead of spending most of my time looking at the code, I want to be able to evaluate what the code does. Depending on the feature being developed, this could mean reviewing screenshots, video recordings, diagrams or other artifacts that allow me to quickly validate correctness of the implementation.

## **Why I'm not moving away from skills altogether**

Strangely enough, if you compare my old Workflow to the Orchestrate repository, there is quite a bit of overlap in terms of the naming and concepts. What has changed considerably is the amount of guidance I'm providing and the way these skills are being executed.

You could say that the next logical step would be to move away from skills altogether and just rely on the model capabilities and the underlying harnesses but I'm personally not there yet, for a couple of reasons.

Even when using SOTA models, the default planning and code generation don't necessarily perform the level of verification I want, nor do they provide me with the verifiable proof I want to review.

I'm also still using local LLMs, these models still require guardrails and concrete instructions. I'm not seeing my local models match the SOTA model way of working like running mutation testing on their own to verify their implementation.

What I'm trying to do with Orchestrate is remove as much instruction I've been accumulating over the last year, while retaining the things that are valuable.I do think the way we engineer will continue to iterate over the next few years. We might eventually get to a point where none of these skills or my skills in general are needed anymore, and I will be perfectly happy to archive another repository.

For now, I'll continue iterating on [Orchestrate](https://github.com/tobrun/orchestrate).
