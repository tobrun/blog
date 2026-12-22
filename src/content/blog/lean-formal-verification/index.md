---
title: 'Introduction to Formal Verification and Lean'
description: 'A practical introduction to formal verification with Lean, exploring how we can use mathematical proofs to verify AI-generated code and integrate them into our existing software engineering workflows.'
pubDate: 2026-12-22
tags:
  ['lean', 'formal-verification', 'verification', 'quality', 'ai-engineering', 'software-factory']
heroImage: ./hero.png
heroImageAlt: 'AI generated picture about topics of the blog'
---

Over the last couple of months, the importance of verification within the software engineering community has been trending due to the introduction of software factories. We are now facing the question about how much we trust the agents outputting the right code.

In one of my previous blogs, I've covered how I'm approaching verification as part of my own agentic software engineering workflows. This ranges from different types of traditional testing techniques to creating custom static code analysis tools to cover domain specific architecture requirements. One of the concepts that has been getting more traction of late is formal verification using Lean proofs.

Now, I'm by no means an expert on this topic, so I wanted to take this blog post as an opportunity to dive into the fundamentals and underlying concepts by building a practical example and share what I've found.

## What is formal verification?

Software engineers are familiar with writing tests to validate the correctness of our software. We provide a set of inputs, execute a piece of code and verify that the output matches our expectations. Depending on how deep we go, we try to cover as many edge cases as possible.

![](./lean-vs-tests.png)

However, unless we're able to test every possible input and state of the system, we're still only testing a part of the potential behaviour. The amount of tests we would need to write for a complex system would increase exponentially. Formal verification solves this differently, it uses math and logic to prove that the software holds true for every possible input covered by our specification.

Maybe the easiest way to explain this is through an example:

![](./bridge.png)

```
Imagine you're building a bridge. One way of verifying that the bridge can carry a certain amount of weight is by test driving thousands of trucks over it, varying their weight, speed and position on the bridge.

Another way would be to use mathematics and physics to calculate the structural integrity of the bridge and prove that, given a set of assumptions around the materials, construction and environmental conditions, it can withstand the loads it was designed for.
```

The math/physics approach is conceptually similar to what we want to achieve with formal verification in software. To make this work, we need three things:

- **A specification** that describes, in a mathematically precise way, the properties we expect our software to adhere to.
- **An implementation** of the functionality we want to verify, or a formal model representing that implementation.
- **A proof** that demonstrates that the implementation satisfies the properties defined in our specification.

Formal verification is a large field consisting out of a set of different technologies and methodologies. For the scope of this blog post, we will be going to simply focus on interactive theorem proving using Lean.

## Why aren't we doing this everywhere?

Formal verification is not a new concept. It's been around for decades and has been mainly used in industries where the cost of a software bug can be significant, such as aerospace, hardware design and critical infrastructure. One of the main reasons we haven't seen broader adoption is the amount of effort required to integrate it. Writing a formal specification and proving that an implementation adheres to it can take significantly more time than writing the implementation itself. It also requires a skill set that most software engineers, myself included, don't have.

There is also the problem of ensuring that you've written the correct specification in the first place. You can perfectly prove that a piece of software adheres to a specification that's fundamentally wrong.

What I find interesting in general about the way of working is changing with AI is that a lot of engineering practices that were previously considered too expensive or time-consuming (eg. mutation testing) are becoming economically viable. I'm curious to see to what extent the same will hold true for formal verification.

If we can offload a significant portion of the work involved in writing and maintaining these proofs to our coding agents, does it still make sense to reserve formal verification for a relatively small subset of the software we build? Should most software we build in the future start from a formal verification base?

## What is Lean?

[Lean](https://lean-lang.org/) is both a functional programming language and an interactive theorem prover, originally created by Leonardo de Moura at Microsoft Research. If you've ever worked with a functional programming language like Haskell, some of the concepts will look familiar.

What makes Lean particularly interesting is that it's built on top of something called dependent type theory. Without going too deep into the mathematics behind it, this allows us to express mathematical statements as types and construct proofs as values of those types. The same language we use to implement a function can also be used to express and prove properties about that function.

Lean has gained quite a bit of popularity within mathematics and AI because it allows to deterministically verify whether a generated proof is valid for a given statement. This is also one of the reasons why Lean has attracted attention from AI research labs, with projects like Google DeepMind's AlphaProof exploring how AI can be used to solve mathematical problems through formal reasoning.

## What does a Lean proof look like?

Let's start with a simple example of a function applying discount to the price of a product.

```
import Std

def applyDiscount (price discount : Nat) : Nat :=
  price - discount
```

We've defined a function that takes in a price and a discount and returns the price after applying the discount. Both inputs and the return value are of type `Nat`, which represents natural numbers, including zero. In other words, our final price for the product can't be negative and bottoms out at zero.

Now let's add a secondary requirement that applying a discount should never result in a price that's higher than the original price. We can express this requirement and prove it in Lean as follows:

```
theorem discount_never_increases (p d : Nat) :
    applyDiscount p d ≤ p := by
  unfold applyDiscount
  omega
```

Let's break this code block down. The first part defines our theorem, which is essentially the property we want to prove. For any given price `p` and discount `d`, the result of applying that discount should be less than or equal to the original price.

Everything that comes after “`by”` is where we're constructing the proof.

To achieve this, we're leveraging something called tactics. You can think of tactics as individual operations that help us work towards the proof of the theorem. In the example above, we're using two of them:

- `unfold applyDiscount` replaces the function call with its underlying implementation, leaving us with `p - d ≤ p`.
- `omega` is a built-in tactic to automatically prove a range of arithmetic statements involving natural numbers and integers.

Lean then checks the resulting proof using its kernel.

What is interesting about this example is how little code is required to express the concepts that would normally require a large test suite to ensure correct behavior.

## What have we actually proven?

Important to note and this is where many lean implementations go wrong is that there is a situation not encapsulated in our proof. Imagine what would happen if we changed the implementation to the following?

```
def applyDiscount (price discount : Nat) : Nat :=
  0
```

Our proof would still be valid..

We could be giving away every single product in our webshop for free, and our formal verification would happily tell us that the theorem still holds. The same would be true if we completely ignored the discount and simply returned the original price. This is something I think becomes particularly important when we start incorporating formal verification into agentic software engineering workflows.

If we're asking an AI agent to write an implementation, come up with the specification and later prove that its implementation adheres to that specification, how confident can we be that the specification actually captures our intent?

We could very easily end up with a mathematically correct proof of a completely incorrect implementation from a business domain perspective.

In the example above, we'd probably want to introduce a couple of additional properties:

- Applying a discount of zero should return the original price.
- A discount greater than or equal to the original price should result in a price of zero.
- A discount smaller than the original price should reduce the price by exactly the discount amount.
- Increasing the discount should never increase the final price.

This is a very clear indication where the human needs to be involved, we shouldn't be outsourcing the definition of your domain logic to AI.

## How does this relate to our production code?

One of the first questions I had when looking into Lean was how does any of this relate to the actual code we're shipping to our customers. I'm not writing code today in Lean and I'm not planning full rewrites of my codebase into it. So how do we benefit from having a mathematically proven implementation of a function in a programming language that we're not using? There are a couple of different ways of approaching this.

![](./lean-integration-types.png)

### Writing production code in Lean

If you are starting a greenfield project, the most straightforward approach is to write the actual implementation in Lean. Lean is a fully fledged programming language capable of compiling applications to native binaries. In our previous example, the `applyDiscount` function is ordinary executable code that we could incorporate into a production application. The proof itself is checked during compile time and removed from the output binary, meaning it doesn't introduce any runtime overhead.

We could also extract a particularly important piece of business logic, implement it in Lean and expose it to the rest of our application through a foreign function interface (FFI) which most programming languages support natively. One of the most important benefits of this approach is that we're proving properties about the actual source code we're compiling and shipping.

### Modelling production code in Lean

The second approach, more applicable to brownfield projects, is to maintain a formal model of our production code in Lean. Our actual implementation could be written in Python, Rust, Kotlin or any other programming language.

We would then implement the relevant behaviour in Lean, define the properties we expect it to adhere to and prove that our model satisfies those properties. Since Lean is also a programming language, we can execute this model and use it as a reference implementation against which we validate our production code.

This is where a concept called **differential testing** comes into play. We generate a large number of inputs, feed those inputs into both implementations and compare their outputs. Whenever there's a discrepancy between the two, we have something to investigate.

We do need to call out something important here. We've formally proven our business logic with a Lean. The confidence we have in the actual production implementation is still dependent on how thoroughly we've validated it against that model (the amount of inputs).

There are also more advanced approaches that allow us to translate existing production code into a formal representation and reason about it more directly, which removes some of the duplicate work involved in maintaining both production and Lean code.

## Incorporating Lean into a software factory

Jumping back to the original reason why I started looking into this, I feel formal verification has a role to play in the verification loop of a software factory. In one of my previous blog posts about moving away from classical spec-driven development, I touched upon how I'm increasingly giving coding agents more freedom in how they approach a problem, while putting significantly more effort into verifying the outcome.

At initial glance, introducing formal specifications might seem the opposite of that. However, there is a difference between writing a detailed spec that instructs an agent on how to implement a specific feature and defining the mathematical properties that should be enforced regardless of how the feature is implemented.

The formal verification approach gives us the ability to continuously evolve an implementation while retaining a set of guarantees around its expected behaviour. To make this a bit a bit more concrete, let's take our previous example and turn it into something that matches a real-world software project.

# A real example: Lean in an agentic engineering loop

![](./lean-iteration.png)

The full code is at [tobrun/lean-verification-example](https://github.com/tobrun/lean-verification-example). Clone it and run `make verify` to follow along.  
The use-case is that we've gotten the following feature request:

```
Add support for stacking multiple discount coupons during checkout. Discounts can be combined, but they must never result in a negative order total, exceed 50% of the original product price, or apply to shipping costs.
```

We want to retain the Python code as-is but have Lean model it which matches the second approach from above. In theory we could implement this also through Lean and compile it as a native binary that we call from Python but most setups will want to leverage differential testing versus depending on Lean directly.

## Step 0: add Lean to your repository

Install [elan](https://github.com/leanprover/elan), Lean's version manager to add two files to your repository.

1\. `Lean-toolchain` will pin the Lean version, so CI check proofs with the same compiler:

```
leanprover/lean4:v4.37.1
```

`2. lakefile.toml` configures Lake which is Lean its build tool:

```
name = "checkout"
defaultTargets = ["Checkout", "oracle"]

[[lean_lib]]
name = "Checkout"
srcDir = "lean"

[[lean_exe]]
name = "oracle"
root = "Oracle"
srcDir = "lean"
```

The lean\_lib configuration holds the spec, the model and the proofs. The lean\_exe will be covered in step 5\. From here, running `lake build` is your proof checker. If it exits green, every proof in the repository is valid.

## Step 1: the human writes the spec

This step requires human involvement, you will translate the feature request into properties checkable by a machine. In our feature request above we can decouple 3 distinct features that we can put into rules:

```
structure Approved (checkout : Order → List Coupon → Receipt) : Prop where
  /-- Issue rule 1: discounts never result in a negative order total. -/
  total_nonneg : ∀ (o : Order) (cs : List Coupon), o.Valid →
    0 ≤ (checkout o cs).total

  /-- Issue rule 2: the combined discount never exceeds 50% of the product price. -/
  discount_cap : ∀ (o : Order) (cs : List Coupon), o.Valid →
    2 * (checkout o cs).discount ≤ o.productPrice

  /-- Issue rule 3: discounts never apply to shipping costs. -/
  shipping_untouched : ∀ (o : Order) (cs : List Coupon), o.Valid →
    (checkout o cs).shipping = o.shipping
  ...
```

Read `discount_cap` out loud: for every valid order and every list of coupons, twice the discount is at most the product price. Not for the orders we tested. For all of them. Notice that spec does not say how to compute a discount. It takes the pricing function as a parameter. The agent can implement checkout any way it wants, as long as the result satisfies `Approved`.

Using the implementation as-is, we are however missing two concrete gaps that might seem so logical for humans to omit but we do need to be concrete in our specification to get the expected business logic:

- We aren’t validating that the receipt is going to be adding up all orders
- We aren't enforcing that a coupon needs a positive value, a negative value could be raising the price which isn't an expected property of the system.

```
  /-- The receipt adds up: the reported discount is the discount actually applied. -/
  accounting : ∀ (o : Order) (cs : List Coupon), o.Valid →
    (checkout o cs).productTotal = o.productPrice - (checkout o cs).discount ∧
    (checkout o cs).total = (checkout o cs).productTotal + (checkout o cs).shipping

  /-- a coupon never makes an order more expensive. -/
  discount_nonneg : ∀ (o : Order) (cs : List Coupon), o.Valid →
    0 ≤ (checkout o cs).discount

```

Getting the spec right is one of the reasons why Lean is very time consuming and hard to implement.

## Step 2: the agent implements the feature

Your coding agent takes a first pass at the feature request and writes Python in `src/checkout/discounts.py`. Let's assume it comes up with this first version for "must not exceed 50%" as a limit on each coupon:

```py
def coupon_discount(product_price: int, coupon: Coupon) -> int:
    match coupon:
        case PercentOff(percent):
            raw = product_price * percent // 100
        case AmountOff(cents):
            raw = cents
    return min(max(raw, 0), product_price // 2)
```

It looks reasonable. A human reviewer skimming this diff would likely LGTM-it, and a couple simple unit tests will pass.

## Step 3: the agent models the code in Lean and tries to prove the spec

The agent now attempts to write a Lean model that mirrors the Python line by line:

```
def couponDiscount (productPrice : Int) : Coupon → Int
  | .percentOff percent => min (max (productPrice * percent / 100) 0) (productPrice / 2)
  | .amountOff cents => min (max cents 0) (productPrice / 2)
```

Then it has to prove `Approved checkout` for that model. Four of the five invariants go through.

## Step 4: the proof fails, and that is the feature

The fifth invariant does not go through. This is what Lean prints:

```
error: Attempt1/FailingProof.lean:49:4: omega could not prove the goal:
a possible counterexample may satisfy the constraints
  a ≥ 1
  a - c ≤ 0
where
 a := o.productPrice
 c := (List.map (couponDiscount o.productPrice) cs).sum
```

In words: nothing stops the sum of coupons to become larger as 50% of the product price. Each coupon is capped but stacking coupons is not. For example, Two 40% coupons are each fine but together could take 80% off a 100.00 order totalling into a price of 20.00.

No test caught this, because we didn't think about writing that test. The proof was able to catch this because a proof does not need to think and implement the case. The agent can iterate: it reads the error, moves the cap from the coupon to the combined discount, and updates the Python code:

```py
def checkout(order: Order, coupons: Sequence[Coupon]) -> Receipt:
    requested = requested_discount(order.product_price, coupons)
    discount = min(max(requested, 0), max_discount(order.product_price))
    product_total = order.product_price - discount
    ...
```

Now the proof goes through and Lean accepts it.

If you want to reproduce this situation, the repository supports the failed attempt in `walkthrough/attempt-1/`. Run `make demo-failure` to see Lean rejecting it.

## Step 5: connect the proof to the code that ships

This is the gotcha from earlier, made concrete. The proof is about the Lean model but what we are shipping to production is Python code. Differential testing is what connects the two, and is where we connect the actual Lean code with Python.

Lean is a programming language, so we can compile it to a native executable. That executable becomes the oracle: give it an order and coupons, it answers with the receipt the verified model produces. The python test code below generates thousands of orders makes sure the Python implementation to match the Lean one:

```py
@settings(max_examples=5_000, deadline=None)
@given(order=orders, coupons=coupon_stacks)
def test_production_matches_the_verified_model(lean_oracle, order, coupons):
    assert checkout(order, coupons) == lean_oracle.checkout(order, coupons)
```

## Bringing this to your existing project

1. Pick the one component that would be catastrophic if wrong.
2. Add `lean-toolchain` and `lakefile.toml` next to your existing code.
3. Write the invariants yourself, as properties of a function, not as an implementation.
4. Let the agent write the model and the proofs, and treat a failed proof as a bug report.
5. Compile the model and differential-test your production code against it.

## Bringing this to a new project

On a greenfield project, you would attempt to write the critical component in Lean itself. The function you prove is the function you ship, so there is no second implementation to drift and no differential testing to keep the two in sync. You still write the invariants, and the agent writes the implementation and the proofs. Lean compiles to C, so you can ship a native binary or expose the component to the rest of your application as a library through FFI.

1. Pick the one component that would be catastrophic if wrong.
2. Write the invariants yourself, as properties of a function.
3. Let the agent write the implementation and the proofs in Lean.
4. Compile it to a native library and call it from the rest of your application through FFI.
5. Test the boundary: type conversions, invalid input and error handling.

## Conclusion

This post only scratches the surface of Lean. The language goes a lot deeper, with many concepts I haven't covered and very different ways of using it. I kept it short on purpose, and I hope it gives you enough to get started.

Formal verification used to be too much effort for most projects. Coding agents that can work on long-horizon tasks are changing that: they can write the model, grind through the proofs and iterate until Lean accepts them. What they can't do is decide what correct means for your business. That work is still on us as humans, and I think it's becoming the most important part of the job.

So pick one component that would be catastrophic if wrong, write down what must always be true, and let your agent try to prove it.
