# CV Automation

This folder contains two related flows:

1. a role-profile conversion path that keeps JSON and YAML in sync
2. an end-to-end resume workflow that turns `cv.md` into RenderCV HTML

## 1. Role profile conversion

Use JSON as the canonical file when you want deterministic editing and easy
tooling support. The matching YAML file is generated from that JSON profile for
readability and for downstream tools that prefer YAML.

### Converter

`json_to_yaml.py` reads a JSON profile and writes a YAML 1.2 compatible subset.

```bash
python scripts/cv/json_to_yaml.py \
  docs/job-application/anthropic-technical-deployment-lead.profile.json \
  --output docs/job-application/anthropic-technical-deployment-lead.profile.yaml
```

### Recommended edit flow

1. Edit the JSON profile.
2. Regenerate the YAML export.
3. Review the role-fit matrix and application answers against the target job.
4. Commit both files together so the structured source and rendered version stay
   aligned.

## 2. Markdown CV to RenderCV HTML

`md_to_rendercv.py` is the end-to-end workflow for a markdown CV.

It accepts either:

- a markdown CV source file such as `cv.md`
- an existing RenderCV YAML file

When the input is markdown, the script:

1. extracts the structured data from `cv.md`
2. writes a RenderCV JSON payload
3. converts that JSON into RenderCV YAML
4. runs `rendercv render`
5. checks that an HTML preview file was actually produced

### Example

```bash
python scripts/cv/md_to_rendercv.py \
  generated/roles/anthropic-technical-deployment-lead-applied-ai/cv.md \
  --output-dir generated/roles/anthropic-technical-deployment-lead-applied-ai/rendercv
```

The output directory will contain:

- `rendercv-input.yaml`
- `rendercv-output/`
- `index.html`

When the source is markdown, the output directory also contains
`rendercv-input.json` as the extracted intermediate payload.

### Expected markdown shape

The parser expects a simple sectioned CV layout:

```md
# Jane Doe
Applied AI technical delivery leader
- Email: jane@example.com
- Location: Munich, Germany

## Summary
Short summary paragraph.

## Experience
### Company | Role
- Location: Munich, Germany
- Dates: 2023-01 to Present
- Achievement bullet

## Education
### School name
- Degree: MSc Computer Science
- Area: AI Systems

## Skills
### Delivery
- Stakeholder management
- Program governance
```

### Validation rules

- the markdown must contain an H1 name heading
- the generated YAML must be accepted by RenderCV
- the render step must produce HTML
- the script fails if HTML is missing, so a YAML load failure does not get
  hidden behind a silent success

### Notes

- If you already have a RenderCV YAML file, pass it directly to the same
  script to validate and render it.
- The RenderCV HTML preview is treated as the final validation step.

## Guardrails

- Do not add experience that you cannot evidence.
- Keep role-specific content aligned with the source material.
- Treat generated YAML as a derived artifact, not the canonical source.
