---
title: "Password Security Guide: Entropy, Passphrases & Offline Cracking Math"
description: "Why length beats obscure symbols, how password entropy bits translate into real GPU cracking times, why NIST dropped forced 90-day resets, and how Web Crypto randomness works."
date: 2026-12-09T00:00:00Z
lastmod: 2026-12-26T00:00:00Z
category: "dev"
faqs:
  - q: "Is a 16-character random password really stronger than an 8-character password with symbols?"
    a: "By orders of magnitude. An 8-character mixed password (`~52 bits` of entropy) can be brute-forced on a consumer GPU cluster in hours or days if a fast hash leaks. A 16-character random password (`~104 bits`) takes longer than the age of the universe to brute-force."
  - q: "Why should I never trust a password generator that uses Math.random()?"
    a: "JavaScript's `Math.random()` is a non-cryptographic pseudo-random number generator (PRNG) designed for animations and simulations, not security. Cryptographic generators must call `window.crypto.getRandomValues()`, which pulls unpredictable entropy directly from your operating system's CSPRNG."
  - q: "Should I rotate my passwords every 90 days?"
    a: "No. Both NIST SP 800-63B and CISA explicitly recommend against arbitrary periodic password expiration, because it pushes people into predictable patterns like `Summer2026!` → `Autumn2026!`. Only rotate immediately if a service suffers a breach or you suspect compromise."
---

Most password advice taught in the 2000s — "8 characters, one capital letter, one number, one exclamation mark, change it every 90 days" — is mathematically obsolete. Modern offline cracking rigs running consumer RTX GPUs can test **tens of billions of guesses per second** against leaked unsalted or fast-hashed password databases, and attackers don't guess randomly: they run dictionary rules that test `P@ssw0rd2026!` in milliseconds.

Generate cryptographically random passwords or diceware-style passphrases locally in your browser (using `window.crypto.getRandomValues`) with our [Strong Password Generator](/tools/password-generator/).

## The Math That Actually Matters: Entropy Bits

Password strength against brute-force cracking is governed by **entropy (H)** — the total number of equally likely combinations, measured in bits:

```text
H = L × log2(N)
```

- **L** = password length (characters, or words for a random passphrase)
- **N** = size of the character pool (e.g., 26 lowercase, 62 alphanumeric, ~94 printable ASCII)

Every single **+1 bit** of entropy **doubles** the attacker's workload. Adding 4 characters does not make a password "a bit stronger" — it multiplies the cracking time by millions.

| Password Style | Pool Size (N) | Length (L) | Entropy | Offline Fast-Hash Resistance |
| :--- | :--- | :--- | :--- | :--- |
| `Tr0ub4dor!` (human pattern) | Predictable rules | 10 chars | ~30–40 bits | **Minutes to hours** |
| Random 8-char (full ASCII) | 94 | 8 chars | 52.4 bits | **Days on a GPU rig** |
| Random 12-char (full ASCII) | 94 | 12 chars | 78.7 bits | **Centuries (strong baseline)** |
| Random 16-char (full ASCII) | 94 | 16 chars | 104.9 bits | **Effectively uncrackable** |
| 5-word Diceware passphrase | 7,776 words | 5 words | 64.6 bits | **Easy to type, strong for master keys** |
| 6-word Diceware passphrase | 7,776 words | 6 words | 77.5 bits | **Ideal for laptop/vault master passwords** |

## The Bigger Threat: Credential Stuffing (Password Reuse)

Even a 24-character random password offers zero protection if you reuse it on two websites. When a small forum or retail store gets breached, attackers take the leaked `email + password` list and run automated scripts against Gmail, banking portals, PayPal, and Amazon within hours.

**The practical 3-step defense:**

1. **Unique password for every single login:** Use a reputable password manager (Bitwarden, 1Password, KeePassXC, or Apple Passwords) so you never have to memorize random strings.
2. **One strong, memorable master passphrase:** Protect your password manager and primary email with a 5-to-6-word truly random passphrase — never a famous quote or song lyric.
3. **Turn on app-based 2FA or Passkeys:** Prefer an authenticator app (TOTP) or hardware security key / Passkey over SMS codes, which remain vulnerable to SIM-swap attacks.

## Why Local Generation Matters

When you use an online password generator, verify that the page creates passwords strictly in client-side JavaScript using `window.crypto.getRandomValues()` with zero network requests. Our [Password Generator](/tools/password-generator/) never transmits a single byte — you can generate keys even with Wi-Fi switched off.
