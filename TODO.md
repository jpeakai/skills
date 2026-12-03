## Now

- shadcn update the richdocs base HTML/JS/CSS
- update the showcase to be shadcn
- test the design profiles across all themes for all of showcase.

## Next

- test the mermaidjs evals again.
- update slopstopper linter for any failures.

## Later

- clean out from skills anything that slopstopper handles now.
- update the skills to be v2ai flavored variant ready for richdocs.

----

Design Profiles

 - A seed should __allow__ for a minimal input setup of a brand design profile pack. Which minimally could be a single brand colour
  - In the absence of any other information the design-profiles skill and scripts _should_ have "reasonable defaults" to derive the rest of the design-profile brand pack
  - A seed should allow for overriding any and all final values as the "reasonable defaults" should never interfere with "user taste"
  - I should also be able to specify a shadcn/ui preset string as a different form of seed and create a derived design-profile brand pack
  - osakanights is my personal theme which I have customised
  - v2ai is the brand pack of the company I work for and I want to make sure the design-profiles can support it too
  - fernline, freshgreens, locomotif are random example company themes I have previously derived from webscraping so they are less important than v2ai and osakanights but important in the role of testing the "reasonable defaults"
  - I am no longer convinced I want seed.json or ir.json as I prefer the look of seed.css and the output theme.css which is a valid superset of a shadcn/ui theme.css
  - An important part of what design-profiles extends is taking a company primary brand colour and performing a "Golden Walk" to produce the categorical colours palette as well as the 5 shades variants for each categorical colour.
  - These categorical colours are critical in semantically encoding categories in mermaidjs, cytoscapejs and plotlyjs charts and diagrams. Especially grouping nodes in diagrams with coloured compound nodes.
  - Whilst we starts with mermaidjs v11 we are moving on to mermaidjs v12+ and we need to look at the defaults they provide out of the box as what "stock" means.
  - The Richdocs Showcase is meant to be my way of visually testing and checking all themes, light/dark, all content types in a neat and clean minisite.
  - We are still contemplating whether to keep design-tokens.json which is a valid DTCG JSON document.
  - There are some gaps in the Richdocs Showcase now as we have increased the semantic roles and complexity of what a design-profile covers.
  - The showcase should have a Sankey Diagram mapping the seed values to what the derived values are.
  - The Showcase should better show shadcn/ui compnents and the mapped colour roles onto those components similar to the cards in http://127.0.0.1:8793/role-compare/role-compare.html
  - I need to nail down these themes so I can move on with testing the updated mermaidjs agent skill against ~/jpai/jpai-library/remark-lint-stopslop/examples/diagrams/ and the automated agent test / eval suite in ~/jpai/jpai-library/remark-lint-stopslop/examples/scripts so there are bigger priorities I need to be moving on with and this is actively blocking me and I can't afford bullshit micro misalignment from the macro picture I am trying to weave together and you're actively hindering me.