# Security Policy

## Supported versions
The latest release (currently 0.1.x) receives security fixes.

## Reporting a vulnerability
Please do not open a public issue for security problems. Use GitHub's private vulnerability reporting (Security tab -> Report a vulnerability) on this repository. Include steps to reproduce and the impact you observed. You should get an acknowledgement within a few days.

## Design notes
- The tool is offline-first and zero-dependency; the demo makes no network calls except loading its own sample JSON from the same origin.
- Your register data never leaves your device unless you export and share it yourself. Treat exported registers as confidential: they describe your systems, owners and gaps.
