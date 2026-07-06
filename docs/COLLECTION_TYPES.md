# Collection Types

Collection types categorize the purpose and domain of a collection. They are descriptive labels, not enforced taxonomy.

## Available types

| Type | Typical use |
|------|-------------|
| `Research` | Research papers, studies, experimental results |
| `Projects` | Active or completed project groupings |
| `Books` | Book collections, reading lists, annotations |
| `Media` | General media assets |
| `Images` | Image collections, galleries, visual references |
| `Videos` | Video content groupings |
| `Audio` | Podcasts, music, recordings |
| `Documents` | Document sets, reports, filings |
| `References` | Bibliographies, citation groups |
| `Learning` | Courses, curricula, study materials |
| `Engineering` | Technical specs, architecture, code references |
| `Business` | Business documents, contracts, plans |
| `Personal` | Personal notes, journals, private groupings |
| `Custom` | User-defined purpose not covered above |

## Type vs taxonomy

Collection types are **intent labels** chosen by the curator. They do not replace taxonomy classification:

- **Type** answers: "What kind of collection is this?"
- **Taxonomy** answers: "What subject domain does this belong to?"

A `Research` collection about machine learning would have type `Research` but its taxonomy classification would come from the taxonomy system.

## Type vs status

Type is set at creation and describes purpose. Status describes lifecycle state. A `Books` collection can be `draft`, `active`, `published`, etc.

## Custom type

Use `Custom` when no predefined type fits. The `metadata` field can provide additional type context:

```typescript
createCollection({
  name: 'Conference Swag',
  type: 'Custom',
  metadata: { customType: 'event-materials' },
});
```

## Future types

New types may be added as the ecosystem grows. Existing types are never removed — deprecated types would be documented in DECISIONS.md.
