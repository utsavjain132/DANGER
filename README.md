# DANGER

> "Your GitHub graph looks empty."  
>  
> Say no more.

Generate realistic, backdated commits in a private repo to create a natural-looking GitHub contribution graph.

```bash
npm install
export GITHUB_TOKEN='YOUR_TOKEN'
node github_green_graph.js <repo_name> <start_date> [end_date]
