---
title: 'Modern take on code review'
description: "In this blogpost I will showcase how I've revised my code review setup for the agentic era. It's showcases the concepts and comcrete guidelines if you want to setup your own automated code review."
pubDate: 2026-12-04
tags: ['ai-eng', 'code-review']
heroImage: ./hero.png
heroImageAlt: 'Autonomous bot operating as a auto-merger'
---

Over the last year, we have been hearing more and more about how code review is becoming the bottleneck of the software development lifecycle. While AI has significantly increased our ability to produce code, the process of reviewing that code hasn't changed. I've heard many statements from friends and colleagues about pull requests becoming too big, AI-generated code being too verbose, and that we are spending too much time reviewing other people AI slop.

To combat this, I've been exploring a different way of doing code review, one that allows me to scale the amount of work I can get done without scaling the amount of time I spend reviewing code.

## A different perspective on code

From the early days of AI coding agents, I've always treated the output of AI in a similar way to the output of a code generator.

When using a code generator, you are typically not interested in the code itself. You are more interested in what the code does. You don't necessarily care how readable the generated code is because you don't intend to maintain it directly. It's a means to get a job done. You change something, regenerate and validate the outcome.

I'm noticing a similarity with how we historically moved from writing assembly to higher-level programming languages. We introduced a level of abstraction and shifted our attention and judgement towards a different layer of the work. While AI-generated code doesn't have the same guarantees as the output of a traditional determenistic code generator, I believe there is a similar opportunity to change the way we operate.

This doesn't mean we should stop caring about code quality or maintainability. It means we should reconsider how much of that responsibility requires direct human involvement and where we should be spending our time and effort (more about this in a later blogpost).

## Code review in its current form

A pull request often contains a lot more than the core change it introduces. With AI, it now contains documentation, tests, comments and potentially very verbose code. The actual code change you want to review might be actually small. It could be a just a couple code blocks, but it gets buried in all the additional slap that AI produces.

We can try to solve some of these problems by instructing AI to write more concise documentation, produce fewer comments or limit the scope of its changes. But, while this can help, I don't think it addresses the root cause of the problem. The code review process we have today was designed around humans producing code. We are now producing code in a fundamentally different way, but we are still require the same process to reviewing it.

I believe there are two things we need to change:

- Only involve humans in the code review process when their involvement adds value. This means supporting the concept of automatically merging changes that have a small blast radius and are considered safe.
- When human involvement is needed, put more effort into presenting the information that actually needs reviewing. This could be a selection of relevant code blocks, an explanation of the behavioral change or even a diagram.

Instead of expecting humans to go through every change, we should build a process that helps humans understand where their attention is needed.

## My code review workflow

I've been playing around with a modern take on code review that consists of three parts:

1. Automated AI code review and incorporation of feedback.
2. Risk analysis and determination of the required level of human involvement.
3. Autonomous management of the pull request.

### 1. AI code review with fresh context

The first step is to have a separate AI code review in CI environement. One of the important aspects here is having a fresh context. Even when using the same model that produced the code, starting from a fresh context can surface issues that weren't identified during the implementation.

There are plenty of integrations available today that allow you to do AI code review on GitHub. I don't think the choice of integration is particularly important for this workflow. What is important though, is automatically incorporating the actionable feedback from the code review into the pull request.

Having AI identify a problem, notify a human, and then having that human ask another AI to resolve it is an unnecessary step in many cases. The workflow should be able to address findings, rerun the relevant tests and trigger another review when needed.

![](./review.png)

### 2. Determining the level of human involvement

A secondary CI workflow is responsible for doing a risk analysis of the pull request. Instead of treating every pull request equally, I evaluate changes across three dimensions:

- **Blast radius:** How many components, systems or user stories are affected by the change?
- **Behavioral complexity:** How difficult is it to reason about the change? Think about algorithms, concurrency or the ordering of operations.
- **Potential damage:** How critical is the affected code to the business, and what happens if the change is incorrect?

The number of lines changed isn't necessarily a good indication of risk. A change to a single line of code can introduce significantly more risk than a change spanning hundreds of lines. Based on this analysis, the workflow classifies a pull request into one of three categories.

![](./labels.png)

#### Auto-merge

Changes that are considered low risk and don't require additional human involvement. Once the required checks and AI review have passed, these changes can be merged automatically. It's however important that you first need to have the systems in place to trust the AI output (verification and building that trust will be covered in a later blogpost).

#### Focused review

Changes where human review adds value, but only for specific parts of the pull request.

For this type of risk, the workflow generates a GitHub comment containing the relevant code blocks, links to the implementation and a diagram explaining the change.

Instead of asking a human to review an entire pull request, we are asking them to reason about a specific change or decision. I've found this one of the more accerlerating parts of the workflow. We have the ability to leverage AI not only to produce and review code, but also to change how we present the change to a human.

A diagram explaining a change in behavior across multiple components can be much more valuable than going through the individual code diffs.

![](./focused-review.png)

#### Full review

Changes that have a sufficiently large blast radius, introduce complex behavior or affect business-critical functionality like changing how billing works requires the full traditional human code review.

The purpose of the risk analysis is not to eliminate human code review, but to be more intentional about when we do it.

The analysis itself is also not a guarantee of safety. Automated merging still needs to operate within the boundaries of deterministic checks, repository policies and explicit restrictions on sensitive changes.

## Having an agent babysit the pull request

After the CI workflows have completed, a separate long-running agent takes over. I deliberately have this agent sitting outside of the GitHub ecosystem. A pull request has a lifecycle that extends beyond the lifetime of an individual CI job.

Other pull requests might get merged in the meantime, introducing conflicts. CI might fail. Additional changes might require another round of code review or risk analysis. These are things that historically required me to regularly go back to a pull request and spend some time getting it closer to being merged.

Today, I delegate much of this work to my autonomous assistant.

It is responsible for:

- Monitoring the state of pull requests.
- Resolving merge conflicts.
- Triggering additional reviews and tests.
- Automatically merging pull requests that are ready.
- Notifying me when my involvement is required.

When a pull request changes, the relevant checks and risk analysis need to be rerun before the agent can merge it. I'm currently using Rakazo with a locally running LLM for this. You could achieve something similar with OpenClaw, Hermes or any other personal assistant frameworks from the AI labs.

The technology you use for this part is less important than having an agent that is continuously available and able to make progress while you are focused on other work.

![](./rakazo.png)

## From reviewing code to reviewing decisions

My role in the code review process has started to change. Instead of spending time going through every line of code that was produced, I increasingly spend my time reviewing intent and validating decisions.

I also spend less time on the operational side of getting a pull request merged. Resolving conflicts, following up on CI failures and triggering additional reviews. I'm still exploring where this concept goes and where the boundaries of automated code review should go. But if we want to benefit from the scale at which AI allows us to produce software, we also need to rethink the processes around producing software.

Rather than scaling our ability to review every line of code, perhaps we should be scaling our ability to determine what is worth reviewing in the first place.
