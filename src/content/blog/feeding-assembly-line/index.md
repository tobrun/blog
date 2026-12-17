---
title: 'Feeding the assembly line, keeping the software factories running.'
description: 'How an army of autonomous agents could continuously source, research and prioritize work to feed the Software Factory assembly line..'
pubDate: 2026-17-04
tags: ['ai-eng', 'software-factory', 'autonomous-agents']
heroImage: ./hero.png
heroImageAlt: 'Autonomous agents sourcing work for the software factory.'
---

Over the last year, the concept of software factories has been trending. A lot of companies are building their own solutions, and I've seen an exponential growth in related products that try to automate the SLDC with AI.

I've experimented with these concepts myself, I've tried full products, created my own version inside agentic harnesses, and even built my own custom UI and harness to operate as a factory. In almost every case, I ended up with a functioning pipeline that was capable of producing software autonomously, but the quality of what came out of it was often not up to standards..

Reflecting at these attempts, I'm now thinking I've been focusing on the wrong part of the problem. It wasn't really about how the factory operated, but rather about how I was feeding it.

## We've been focusing on the factory assembly line

Most implementations of software factories operate like this. You create an issue and out of the factory a PR emerging fixing your bug.

A lot of the effort goes into making that assembly line effective. There's a lot of talk in the industry about how to properly scaffold projects, create custom build static code analysis to enforce architecture boundaries and build verification mechanisms to ensure quality control.

All of these are great, and I've built these myself, but even if we've built the perfect factory line, we're still faced with the issue about how we effectively feed the assembly line. It's an area within the industry that we haven't been investing enough into and soon more will start to realize this.

## Building an army of agents

The first change is about wanting to move away from human issue creation as the primary input of the software factory. There are so many different data sources within a company that we can leverage as input for improving our product. What I project is having a large scale of relatively small, autonomous agents that continuously operate across different sources.

Some examples of what these agents could be doing:

- Monitoring Slack conversations to perform sentiment analysis to track down potential improvements.
- Monitoring dashboards, crash reporting and production logs to identify regressions or recurring exceptions.
- Agent to agent communication with personal AI assistants to uncover paintpoints from personal assistant memory or meeting conversations..
- Monitoring CI infrastructure to identify flaky tests, recurring failures or opportunities to improve build times.
- Monitoring external sources, such as competitor products, engineering blogs or about advancements in our own technology stack.
- Analyzing product analytics and user telemetry to identify product pain points.

Some of these agents would be event-driven, while others will operate on a schedule. Some might run every hour, while others might only need to run once a week.

What I particularly like about this concept is that we're no longer relying solely on humans to identify improvements of the product. We're using data that already existed in the company, but is now surfaced more efficiently by agents.

## Garbage in, garbage out**

As with almost everything in AI, we're faced with the problem of garbage in, garbage out.

Just because we now have an army of agents capable of finding problems doesn't mean that we should be feeding them directly into our software factory. Someone might report that a particular feature isn't working, but the root cause could just as well have been an internet connectivity issue or something completely unrelated to the product itself.

Before we start addressing a problem, we should build a case with evidence that the problem actually exists. I think this is where we need to introduce an additional layer of agents that are responsible for validating the findings produced by our sourcing agents.

For example, if an agent monitoring Slack finds that multiple people complain about the performance, another agent could take that finding and compare it with our observability data, recent deployments and potentially even perform root cause analysis on the issue.

What comes out of this process shouldn't necessarily be a PR. It should be a small, evidence-backed report describing the problem, its impact and why we believe it's worth addressing. The context created as part of this investigation needs to be transferable to the next agent.

I think this is showing the shift in software engineering: producing software is cheap, but our ability to identify requirements and correctness is not.

## Denoising and prioritizing the input

Another problem we are seeing is that agents produce faster than humans are capable of keeping up. For example, multiple agents might find the exact same issue. We don't want the software factory to start fixing the same problem 5 times over and producing 5 different PRs.

We need to have a mechanism that can group these together, align the evidence and ensure that the problem is actionable by the time it gets picked up by the factory. This is also where prioritization becomes important. Just because we have identified an actual problem doesn't mean it's worth addressing.

There is still a cost associated with producing and maintaining software, even if the cost of writing the code is cheap. There are infra, maintenance and added complexity costs of adding code to our systems. I feel it will become more clear that we need to start weighing the solution outcomes against its costs.

## **Avoiding another human bottleneck**

At this point in the blogpost, we're yet again hitting the human bottleneck issue. This is a very similar story to what I recently blogged about in my [modern take on code review](https://blog.tobrun.com/blog/modern-code-review/) where we touched on how we significantly increased our ability to produce code, but we not increased our ability to review it.

If we're going to have hundreds of agents continuously sourcing findings, we can't expect humans to go through all of those findings and individually decide which ones should be addressed.

What I'm proposing here is having AI classify, pre-triage and rank the work that is being produced by these agents. Initially, I would still want to have a human involved in refining and signing off on the majority of the work that gets queued but we should also train a custom ML model that can automatically handle the queue without human supervision. Rather than scaling human involvement in making decisions, we should be using previous made decisions to improve the system.

## The architecture

The architecture I’m building can be broken down into a couple of different layers:

![](./arch.png)

1. **Sourcing:** Cron-based and event-driven agents continuously find issues and opportunities across data sources.
2. **Research:** Agents gather case evidence, validate findings, reproduce problems and correlate information across different sources.
3. **Triaging:** Findings are deduped, classified and prioritized. Depending on the maturity of the system (trust), findings are either automatically queued or require human signoff.
4. **Implementation:** The software factory takes the queued item and goes through the implementation and verification flow.
5. **Verification:** Independent agents validate solution correctness.
6. **Ship:** PR gets created, CI deterministic testing, AI code review, auto-merge analysis, agents resolve conflicts and handhold merging PR.

Now that we've introduced the system at a high level, I want to explore some of the underlying technologies more deeply and the engineering practices that I think are required to make this work at scale.

## Building up our own data warehouse

One of the things I've become more bullish on is the value of maintaining all of our own data rather than having every agent independently interact with the APIs of the systems it's integrating with. While directly integrating with APIs through MCP servers or CLIs is often the easiest solution, the value starts to flip when multiple agents are involved.

If we have some agents consuming Slack, GitHub, CI, observability and analytics, there's a lot of value in collecting these parts in a centralized place. Not only does it make it easier for agents to query and correlate information across different systems, but we're also continuously building up a dataset that can serve the next generation of agents.

![](./warehouse.png)

There are however also tradeoffs, such a dataset introduces the challenges around data freshness, access control, retention and security. But I think this self-governed data layer will become an increasingly important for many organisations building agents.

## Agents that improve over time

Another important part of the system is compounding agent abilities over time. If an agent is scheduled to run a recurring task every day, we don't want that agent to start from scratch every single time it runs. It should be able to build up knowledge about the systems, the findings, the mistakes and the feedback it has received from humans or other agents. This doesn't necessarily need to be a complex memory system. For many agents, a simple Markdown file that gets maintained across sessions might already be sufficient to get started.

![](./improve.png)

There is also the concept of introducing agents that are responsible for monitoring other agents. Something like a LLM-as-a-judge running independently of the agent loop that proposes improvements to the running agent instructions. Rather than having to maintain every single agent within the system ourselves, we can slowly start introducing mechanisms for the system to maintain itself.

## Closing the loop after implementation

There is one additional type of agent that I want to highlight, as it has shown to be useful by catching many regressions in my software factories. It's an independent agent that runs after work has been merged to main and verifies whether the original problem has actually been resolved.

I've seen many situations where coding agents claimed that work was done without it being true. Even with extensive verification mechanisms, things can still slip through the cracks.

- If the original finding was reproducible with an end-to-end test, I want an independent agent to execute that exact flow again against the deployed version.
- If the original finding was related to runtime exceptions in production, I want an agent to monitor whether those exceptions actually disappear after the fix has been deployed.

If the problem resurfaces, that information should make its way back into the software factory, together with the context of what has already been attempted.

![](./reverify.png)

To make this work, we do need to invest in the testability and observability of our software. We need to provide agents with the mechanisms to interact with our applications, capture screenshots and videos, execute end-to-end tests and query the relevant telemetry.

This is also why I think the evidence collected at the start of assembly is so important. That case evidence becomes the basis for verification of the output of the factory.

## Towards a continuously operating software factory

What excites me is the concept of moving away from explicit human involved software factories towards one that is continuously operating in the background. A system that is continuously identifying opportunities to improve itself, researching those opportunities, implementing changes and independently verifying whether those changes have had success.

I don't think this means removing humans fully from software engineering. There are still areas where I want humans to make decisions but I do think we want to invest into reducing the amount of human involvement where we are the bottleneck and that is not only as part of the code review.

In my next iterations of software factories, I want to spend equal amounts in perfecting the assembly line versus building the infrastructure around it because in the end, an assembly line is only as productive as the work we're feeding into it.
