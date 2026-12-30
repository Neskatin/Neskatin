# AGENTS.md

## Security Guidelines

* Never commit secrets, tokens, certificates, or connection strings.
* Use configuration providers, environment variables, or secret stores.
* Validate external input.
* Avoid logging sensitive data.

## Pull Request Template

- When I ask for a PR Template, use the template in `.github/pull_request_template.md`
- Look at `GitVersion.yml` if it exists, for the Version bump commit message
- Keep yourself as short as possible
- Remove unnecessary parts and do not add unnecessary details
- Do NOT remove the checkbox list items which are not checked
- Do NOT run the tests to generate the template, if I have tests which cover it then I run it before I asked to generate it
- Print me the template as Markdown so I can copy it into my PR

## Pull Request Expectations

Before completing work:

```bash
make check
```

Summarize what changed, what was tested, and any risks or follow-up work.
