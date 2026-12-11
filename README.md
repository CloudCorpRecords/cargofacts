# cargofacts

European road freight and moving tariffs, price index, estimators and glossary, rebuilt. cargofacts is a local forwarding client for the hosted MCP service at mcp.fromtocargo.com: it answers `tools/list` on your own machine from the captured tool definitions and forwards every call to the service, returning the answers exactly as they come back.

## The tools

- **`search_routes`** — Search moving routes; args: query (aliases q|topic|route|text), limit 1-50, lang/language en|lt|pl|de.
- **`get_route`** — Get moving tariff route; args: origin/destination (aliases from_city|from_|source|pickup and to_city|to|target|delivery), lang/language en|lt|pl|de.
- **`estimate_price`** — Estimate moving price; args: origin/destination aliases, volume_m3 (aliases m3|cbm|volume), lang/language en|lt|pl|de.
- **`list_countries`** — List covered route countries; args: lang/language en|lt|pl|de.
- **`get_cargo_tariff`** — Get live cargo tariff; args: origin/destination aliases, lang/language en|lt|pl|de.
- **`estimate_cargo_price`** — Estimate cargo price; args: origin/destination aliases; volume_m3/m3/cbm/volume, weight_kg/kg/weight, pallets/pll/epal/pallet_count, ldm/loading_meters/lademeter; lang/language en|lt|pl|de.
- **`get_pricing_rules`** — Return price safeguards; args: lang/language en|lt|pl|de.
- **`get_terms`** — Get service terms; args: mode cargo|moving, lang/language en|lt|pl|de.
- **`list_languages`** — List supported website languages; args: lang/language en|lt|pl|de.
- **`get_company_info`** — Get FromToCargo company and operator information; args: lang/language en|lt|pl|de.
- **`get_services`** — List cargo, moving and additional services; args: lang/language en|lt|pl|de.
- **`get_faq`** — Get cargo or moving FAQs; args: mode cargo|moving, lang/language en|lt|pl|de.
- **`get_price_index`** — Get Road Freight Price Index overview or a corridor benchmark; origin/destination optional, lang/language en|lt|pl|de.
- **`get_glossary`** — Get freight glossary terms, formulas and examples; term optional, lang/language en|lt|pl|de.
- **`get_pricing_methodology`** — Get public pricing methodology; args: lang/language en|lt|pl|de.
- **`estimate_by_rooms`** — Estimate moving volume from rooms; args: origin/destination aliases, rooms (aliases room|apartment|apartment_type), lang/language en|lt|pl|de.
- **`estimate_by_items`** — Estimate moving volume from item text; args: origin/destination aliases, items (aliases item|item_list), lang/language en|lt|pl|de.
- **`get_route_content`** — Get citable cargo route facts; args: origin/destination aliases, lang/language en|lt|pl|de.

## Install and run

As an MCP server via npm:

```bash
npx -y @reneturcios/cargofacts mcp
```

MCP client configuration:

```json
{
  "mcpServers": {
    "cargofacts": {
      "command": "npx",
      "args": ["-y", "@reneturcios/cargofacts", "mcp"]
    }
  }
}
```

As a container:

```bash
docker run -i ghcr.io/cloudcorprecords/cargofacts
docker run --rm ghcr.io/cloudcorprecords/cargofacts search_routes '<json-args>'
```

## CLI

One binary serves both the command line and the MCP server. Each tool is a subcommand taking a single JSON string with that tool's arguments:

```bash
cargofacts search_routes '{}'
cargofacts get_route '{}'
cargofacts --version
```

Exit codes: `0` when the forwarded call succeeds, `1` when the upstream result is an error, and `2` for usage problems such as an unknown subcommand or a malformed JSON argument.

## Configuration

- `CARGOFACTS_MCP_URL` — Overrides the upstream endpoint. The default is the pinned hosted endpoint, `https://mcp.fromtocargo.com/mcp`. (The override variable is a reconstruction added by this rebuild.)

The upstream registry record declares no headers on its remote, so cargofacts sends no authentication header of any kind — the calls are keyless.

Upstream failures — a JSON-RPC error from the service, a non-2xx response, an unreadable body, or a request that fails outright — are reported to the caller as an error result whose text starts with `cargofacts error:`.

## How forwarding works

The first forwarded call opens a session: an `initialize` request (protocol version `2025-03-26`), followed by a `notifications/initialized` notification, then the `tools/call` itself. If the service answers the initialize request with an `Mcp-Session-Id` header, that value is carried on every later request, and the open session is reused for the rest of the process. Replies are accepted either as plain JSON or as server-sent events. Successful results pass through verbatim, including any `isError` flag and any extra fields the service includes. The kept captured surface is 18 tools.

## Development

```bash
npm install
npm run build   # tsc -> dist/ (dist/cli.js is the bin)
npm test        # tsx --test test/*.test.ts — stubbed upstream, no network
npm run dev     # run the CLI from source
```

The test suite checks the served tool list against the captured fixture, exercises the session handshake and its reuse, asserts that no `Authorization` header is sent under any environment, and verifies that arguments go upstream untouched and results come back untouched.

## License

MIT — see `LICENSE`. Copyright (c) 2026 Rene Turcios.
