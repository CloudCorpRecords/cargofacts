/**
 * cargofacts core: a forwarding client for the hosted
 * MCP server at https://mcp.fromtocargo.com/mcp.
 *
 * No data of the upstream service lives on this machine.
 * tools/list is answered from the literal definitions
 * below, which reproduce a live capture of the upstream
 * server word for word (name, title where captured,
 * description and inputSchema exactly as captured). A
 * tools/call travels upstream over a streamable-HTTP
 * JSON-RPC session: an initialize POST, a
 * notifications/initialized POST, then the tools/call
 * POST, carrying the Mcp-Session-Id response header on
 * later requests when the upstream issues one. The
 * session opens lazily on the first forwarded call and
 * is reused for the client's lifetime.
 *
 * The endpoint is pinned to https://mcp.fromtocargo.com/mcp
 * and may be replaced with the CARGOFACTS_MCP_URL
 * environment variable (that override is a labelled
 * reconstruction). The registry record declares NO
 * headers on the remote: no auth header is ever sent,
 * under any environment.
 *
 * A successful upstream result is returned exactly as
 * received, isError flag and extra fields included.
 * Failures — an upstream JSON-RPC error, a non-2xx
 * status, a body that cannot be parsed, or a fetch
 * that throws or times out — become an isError result
 * whose text begins with `cargofacts error:` (that
 * rendering is a labelled reconstruction). Replies may
 * be plain JSON or SSE (`data:` lines); the JSON-RPC
 * message whose id matches the request wins.
 */
import type {
  FetchFn,
  FetchResponseLike,
  ForwardDeps,
  ToolArgs,
  ToolDef,
  ToolResult,
} from "./types.js";

export const VERSION = "0.1.0";

export const DEFAULT_ENDPOINT_URL = "https://mcp.fromtocargo.com/mcp";

export const DEFAULT_TIMEOUT_MS = 30000;

export const PROTOCOL_VERSION = "2025-03-26";

/* ------------------------------------------------------------------ */
/* Tool definitions (tools/list literals, verbatim from the live       */
/* capture in harness/fixtures/fromtocargo-tools.json;        */
/* generated programmatically by parsing and re-serialising the        */
/* fixture JSON, never retyped)                                        */
/* ------------------------------------------------------------------ */

export const TOOL_DEFS: ToolDef[] = [
  {
    "name": "search_routes",
    "description": "Search moving routes; args: query (aliases q|topic|route|text), limit 1-50, lang/language en|lt|pl|de.",
    "inputSchema": {
      "properties": {
        "query": {
          "default": "",
          "title": "Query",
          "type": "string",
          "description": "The query argument for search_routes. Type: string. Default: ."
        },
        "limit": {
          "default": 10,
          "title": "Limit",
          "type": "integer",
          "description": "The limit argument for search_routes. Type: integer. Default: 10."
        },
        "q": {
          "default": "",
          "title": "Q",
          "type": "string",
          "description": "The q argument for search_routes. Type: string. Default: ."
        },
        "topic": {
          "default": "",
          "title": "Topic",
          "type": "string",
          "description": "The topic argument for search_routes. Type: string. Default: ."
        },
        "route": {
          "default": "",
          "title": "Route",
          "type": "string",
          "description": "The route argument for search_routes. Type: string. Default: ."
        },
        "text": {
          "default": "",
          "title": "Text",
          "type": "string",
          "description": "The text argument for search_routes. Type: string. Default: ."
        },
        "lang": {
          "default": "",
          "title": "Lang",
          "type": "string",
          "description": "The lang argument for search_routes. Type: string. Default: ."
        },
        "language": {
          "default": "",
          "title": "Language",
          "type": "string",
          "description": "The language argument for search_routes. Type: string. Default: ."
        }
      },
      "title": "search_routesArguments",
      "type": "object"
    }
  },
  {
    "name": "get_route",
    "description": "Get moving tariff route; args: origin/destination (aliases from_city|from_|source|pickup and to_city|to|target|delivery), lang/language en|lt|pl|de.",
    "inputSchema": {
      "properties": {
        "origin": {
          "default": "",
          "title": "Origin",
          "type": "string",
          "description": "The origin argument for get_route. Type: string. Default: ."
        },
        "destination": {
          "default": "",
          "title": "Destination",
          "type": "string",
          "description": "The destination argument for get_route. Type: string. Default: ."
        },
        "from_city": {
          "default": "",
          "title": "From City",
          "type": "string",
          "description": "The from city argument for get_route. Type: string. Default: ."
        },
        "from_": {
          "default": "",
          "title": "From",
          "type": "string",
          "description": "The from  argument for get_route. Type: string. Default: ."
        },
        "source": {
          "default": "",
          "title": "Source",
          "type": "string",
          "description": "The source argument for get_route. Type: string. Default: ."
        },
        "pickup": {
          "default": "",
          "title": "Pickup",
          "type": "string",
          "description": "The pickup argument for get_route. Type: string. Default: ."
        },
        "to_city": {
          "default": "",
          "title": "To City",
          "type": "string",
          "description": "The to city argument for get_route. Type: string. Default: ."
        },
        "to": {
          "default": "",
          "title": "To",
          "type": "string",
          "description": "The to argument for get_route. Type: string. Default: ."
        },
        "target": {
          "default": "",
          "title": "Target",
          "type": "string",
          "description": "The target argument for get_route. Type: string. Default: ."
        },
        "delivery": {
          "default": "",
          "title": "Delivery",
          "type": "string",
          "description": "The delivery argument for get_route. Type: string. Default: ."
        },
        "lang": {
          "default": "",
          "title": "Lang",
          "type": "string",
          "description": "The lang argument for get_route. Type: string. Default: ."
        },
        "language": {
          "default": "",
          "title": "Language",
          "type": "string",
          "description": "The language argument for get_route. Type: string. Default: ."
        }
      },
      "title": "get_routeArguments",
      "type": "object"
    }
  },
  {
    "name": "estimate_price",
    "description": "Estimate moving price; args: origin/destination aliases, volume_m3 (aliases m3|cbm|volume), lang/language en|lt|pl|de.",
    "inputSchema": {
      "properties": {
        "origin": {
          "default": "",
          "title": "Origin",
          "type": "string",
          "description": "The origin argument for estimate_price. Type: string. Default: ."
        },
        "destination": {
          "default": "",
          "title": "Destination",
          "type": "string",
          "description": "The destination argument for estimate_price. Type: string. Default: ."
        },
        "volume_m3": {
          "default": 0,
          "title": "Volume M3",
          "type": "number",
          "description": "The volume m3 argument for estimate_price. Type: number. Default: 0."
        },
        "m3": {
          "default": 0,
          "title": "M3",
          "type": "number",
          "description": "The m3 argument for estimate_price. Type: number. Default: 0."
        },
        "cbm": {
          "default": 0,
          "title": "Cbm",
          "type": "number",
          "description": "The cbm argument for estimate_price. Type: number. Default: 0."
        },
        "volume": {
          "default": 0,
          "title": "Volume",
          "type": "number",
          "description": "The volume argument for estimate_price. Type: number. Default: 0."
        },
        "from_city": {
          "default": "",
          "title": "From City",
          "type": "string",
          "description": "The from city argument for estimate_price. Type: string. Default: ."
        },
        "from_": {
          "default": "",
          "title": "From",
          "type": "string",
          "description": "The from  argument for estimate_price. Type: string. Default: ."
        },
        "source": {
          "default": "",
          "title": "Source",
          "type": "string",
          "description": "The source argument for estimate_price. Type: string. Default: ."
        },
        "pickup": {
          "default": "",
          "title": "Pickup",
          "type": "string",
          "description": "The pickup argument for estimate_price. Type: string. Default: ."
        },
        "to_city": {
          "default": "",
          "title": "To City",
          "type": "string",
          "description": "The to city argument for estimate_price. Type: string. Default: ."
        },
        "to": {
          "default": "",
          "title": "To",
          "type": "string",
          "description": "The to argument for estimate_price. Type: string. Default: ."
        },
        "target": {
          "default": "",
          "title": "Target",
          "type": "string",
          "description": "The target argument for estimate_price. Type: string. Default: ."
        },
        "delivery": {
          "default": "",
          "title": "Delivery",
          "type": "string",
          "description": "The delivery argument for estimate_price. Type: string. Default: ."
        },
        "lang": {
          "default": "",
          "title": "Lang",
          "type": "string",
          "description": "The lang argument for estimate_price. Type: string. Default: ."
        },
        "language": {
          "default": "",
          "title": "Language",
          "type": "string",
          "description": "The language argument for estimate_price. Type: string. Default: ."
        }
      },
      "title": "estimate_priceArguments",
      "type": "object"
    }
  },
  {
    "name": "list_countries",
    "description": "List covered route countries; args: lang/language en|lt|pl|de.",
    "inputSchema": {
      "properties": {
        "lang": {
          "default": "",
          "title": "Lang",
          "type": "string",
          "description": "The lang argument for list_countries. Type: string. Default: ."
        },
        "language": {
          "default": "",
          "title": "Language",
          "type": "string",
          "description": "The language argument for list_countries. Type: string. Default: ."
        }
      },
      "title": "list_countriesArguments",
      "type": "object"
    }
  },
  {
    "name": "get_cargo_tariff",
    "description": "Get live cargo tariff; args: origin/destination aliases, lang/language en|lt|pl|de.",
    "inputSchema": {
      "properties": {
        "origin": {
          "default": "",
          "title": "Origin",
          "type": "string",
          "description": "The origin argument for get_cargo_tariff. Type: string. Default: ."
        },
        "destination": {
          "default": "",
          "title": "Destination",
          "type": "string",
          "description": "The destination argument for get_cargo_tariff. Type: string. Default: ."
        },
        "from_city": {
          "default": "",
          "title": "From City",
          "type": "string",
          "description": "The from city argument for get_cargo_tariff. Type: string. Default: ."
        },
        "from_": {
          "default": "",
          "title": "From",
          "type": "string",
          "description": "The from  argument for get_cargo_tariff. Type: string. Default: ."
        },
        "source": {
          "default": "",
          "title": "Source",
          "type": "string",
          "description": "The source argument for get_cargo_tariff. Type: string. Default: ."
        },
        "pickup": {
          "default": "",
          "title": "Pickup",
          "type": "string",
          "description": "The pickup argument for get_cargo_tariff. Type: string. Default: ."
        },
        "to_city": {
          "default": "",
          "title": "To City",
          "type": "string",
          "description": "The to city argument for get_cargo_tariff. Type: string. Default: ."
        },
        "to": {
          "default": "",
          "title": "To",
          "type": "string",
          "description": "The to argument for get_cargo_tariff. Type: string. Default: ."
        },
        "target": {
          "default": "",
          "title": "Target",
          "type": "string",
          "description": "The target argument for get_cargo_tariff. Type: string. Default: ."
        },
        "delivery": {
          "default": "",
          "title": "Delivery",
          "type": "string",
          "description": "The delivery argument for get_cargo_tariff. Type: string. Default: ."
        },
        "lang": {
          "default": "",
          "title": "Lang",
          "type": "string",
          "description": "The lang argument for get_cargo_tariff. Type: string. Default: ."
        },
        "language": {
          "default": "",
          "title": "Language",
          "type": "string",
          "description": "The language argument for get_cargo_tariff. Type: string. Default: ."
        }
      },
      "title": "get_cargo_tariffArguments",
      "type": "object"
    }
  },
  {
    "name": "estimate_cargo_price",
    "description": "Estimate cargo price; args: origin/destination aliases; volume_m3/m3/cbm/volume, weight_kg/kg/weight, pallets/pll/epal/pallet_count, ldm/loading_meters/lademeter; lang/language en|lt|pl|de.",
    "inputSchema": {
      "properties": {
        "origin": {
          "default": "",
          "title": "Origin",
          "type": "string",
          "description": "The origin argument for estimate_cargo_price. Type: string. Default: ."
        },
        "destination": {
          "default": "",
          "title": "Destination",
          "type": "string",
          "description": "The destination argument for estimate_cargo_price. Type: string. Default: ."
        },
        "volume_m3": {
          "default": 0,
          "title": "Volume M3",
          "type": "number",
          "description": "The volume m3 argument for estimate_cargo_price. Type: number. Default: 0."
        },
        "weight_kg": {
          "default": 0,
          "title": "Weight Kg",
          "type": "number",
          "description": "The weight kg argument for estimate_cargo_price. Type: number. Default: 0."
        },
        "pallets": {
          "default": 0,
          "title": "Pallets",
          "type": "number",
          "description": "The pallets argument for estimate_cargo_price. Type: number. Default: 0."
        },
        "ldm": {
          "default": 0,
          "title": "Ldm",
          "type": "number",
          "description": "The ldm argument for estimate_cargo_price. Type: number. Default: 0."
        },
        "m3": {
          "default": 0,
          "title": "M3",
          "type": "number",
          "description": "The m3 argument for estimate_cargo_price. Type: number. Default: 0."
        },
        "cbm": {
          "default": 0,
          "title": "Cbm",
          "type": "number",
          "description": "The cbm argument for estimate_cargo_price. Type: number. Default: 0."
        },
        "volume": {
          "default": 0,
          "title": "Volume",
          "type": "number",
          "description": "The volume argument for estimate_cargo_price. Type: number. Default: 0."
        },
        "kg": {
          "default": 0,
          "title": "Kg",
          "type": "number",
          "description": "The kg argument for estimate_cargo_price. Type: number. Default: 0."
        },
        "weight": {
          "default": 0,
          "title": "Weight",
          "type": "number",
          "description": "The weight argument for estimate_cargo_price. Type: number. Default: 0."
        },
        "pll": {
          "default": 0,
          "title": "Pll",
          "type": "number",
          "description": "The pll argument for estimate_cargo_price. Type: number. Default: 0."
        },
        "epal": {
          "default": 0,
          "title": "Epal",
          "type": "number",
          "description": "The epal argument for estimate_cargo_price. Type: number. Default: 0."
        },
        "pallet_count": {
          "default": 0,
          "title": "Pallet Count",
          "type": "number",
          "description": "The pallet count argument for estimate_cargo_price. Type: number. Default: 0."
        },
        "loading_meters": {
          "default": 0,
          "title": "Loading Meters",
          "type": "number",
          "description": "The loading meters argument for estimate_cargo_price. Type: number. Default: 0."
        },
        "lademeter": {
          "default": 0,
          "title": "Lademeter",
          "type": "number",
          "description": "The lademeter argument for estimate_cargo_price. Type: number. Default: 0."
        },
        "from_city": {
          "default": "",
          "title": "From City",
          "type": "string",
          "description": "The from city argument for estimate_cargo_price. Type: string. Default: ."
        },
        "from_": {
          "default": "",
          "title": "From",
          "type": "string",
          "description": "The from  argument for estimate_cargo_price. Type: string. Default: ."
        },
        "source": {
          "default": "",
          "title": "Source",
          "type": "string",
          "description": "The source argument for estimate_cargo_price. Type: string. Default: ."
        },
        "pickup": {
          "default": "",
          "title": "Pickup",
          "type": "string",
          "description": "The pickup argument for estimate_cargo_price. Type: string. Default: ."
        },
        "to_city": {
          "default": "",
          "title": "To City",
          "type": "string",
          "description": "The to city argument for estimate_cargo_price. Type: string. Default: ."
        },
        "to": {
          "default": "",
          "title": "To",
          "type": "string",
          "description": "The to argument for estimate_cargo_price. Type: string. Default: ."
        },
        "target": {
          "default": "",
          "title": "Target",
          "type": "string",
          "description": "The target argument for estimate_cargo_price. Type: string. Default: ."
        },
        "delivery": {
          "default": "",
          "title": "Delivery",
          "type": "string",
          "description": "The delivery argument for estimate_cargo_price. Type: string. Default: ."
        },
        "lang": {
          "default": "",
          "title": "Lang",
          "type": "string",
          "description": "The lang argument for estimate_cargo_price. Type: string. Default: ."
        },
        "language": {
          "default": "",
          "title": "Language",
          "type": "string",
          "description": "The language argument for estimate_cargo_price. Type: string. Default: ."
        }
      },
      "title": "estimate_cargo_priceArguments",
      "type": "object"
    }
  },
  {
    "name": "get_pricing_rules",
    "description": "Return price safeguards; args: lang/language en|lt|pl|de.",
    "inputSchema": {
      "properties": {
        "lang": {
          "default": "",
          "title": "Lang",
          "type": "string",
          "description": "The lang argument for get_pricing_rules. Type: string. Default: ."
        },
        "language": {
          "default": "",
          "title": "Language",
          "type": "string",
          "description": "The language argument for get_pricing_rules. Type: string. Default: ."
        }
      },
      "title": "get_pricing_rulesArguments",
      "type": "object"
    }
  },
  {
    "name": "get_terms",
    "description": "Get service terms; args: mode cargo|moving, lang/language en|lt|pl|de.",
    "inputSchema": {
      "properties": {
        "mode": {
          "default": "cargo",
          "title": "Mode",
          "type": "string",
          "description": "The mode argument for get_terms. Type: string. Default: cargo."
        },
        "lang": {
          "default": "",
          "title": "Lang",
          "type": "string",
          "description": "The lang argument for get_terms. Type: string. Default: ."
        },
        "language": {
          "default": "",
          "title": "Language",
          "type": "string",
          "description": "The language argument for get_terms. Type: string. Default: ."
        }
      },
      "title": "get_termsArguments",
      "type": "object"
    }
  },
  {
    "name": "list_languages",
    "description": "List supported website languages; args: lang/language en|lt|pl|de.",
    "inputSchema": {
      "properties": {
        "lang": {
          "default": "",
          "title": "Lang",
          "type": "string",
          "description": "The lang argument for list_languages. Type: string. Default: ."
        },
        "language": {
          "default": "",
          "title": "Language",
          "type": "string",
          "description": "The language argument for list_languages. Type: string. Default: ."
        }
      },
      "title": "list_languagesArguments",
      "type": "object"
    }
  },
  {
    "name": "get_company_info",
    "description": "Get FromToCargo company and operator information; args: lang/language en|lt|pl|de.",
    "inputSchema": {
      "properties": {
        "lang": {
          "default": "",
          "title": "Lang",
          "type": "string",
          "description": "The lang argument for get_company_info. Type: string. Default: ."
        },
        "language": {
          "default": "",
          "title": "Language",
          "type": "string",
          "description": "The language argument for get_company_info. Type: string. Default: ."
        }
      },
      "title": "get_company_infoArguments",
      "type": "object"
    }
  },
  {
    "name": "get_services",
    "description": "List cargo, moving and additional services; args: lang/language en|lt|pl|de.",
    "inputSchema": {
      "properties": {
        "lang": {
          "default": "",
          "title": "Lang",
          "type": "string",
          "description": "The lang argument for get_services. Type: string. Default: ."
        },
        "language": {
          "default": "",
          "title": "Language",
          "type": "string",
          "description": "The language argument for get_services. Type: string. Default: ."
        }
      },
      "title": "get_servicesArguments",
      "type": "object"
    }
  },
  {
    "name": "get_faq",
    "description": "Get cargo or moving FAQs; args: mode cargo|moving, lang/language en|lt|pl|de.",
    "inputSchema": {
      "properties": {
        "mode": {
          "default": "cargo",
          "title": "Mode",
          "type": "string",
          "description": "The mode argument for get_faq. Type: string. Default: cargo."
        },
        "lang": {
          "default": "",
          "title": "Lang",
          "type": "string",
          "description": "The lang argument for get_faq. Type: string. Default: ."
        },
        "language": {
          "default": "",
          "title": "Language",
          "type": "string",
          "description": "The language argument for get_faq. Type: string. Default: ."
        }
      },
      "title": "get_faqArguments",
      "type": "object"
    }
  },
  {
    "name": "get_price_index",
    "description": "Get Road Freight Price Index overview or a corridor benchmark; origin/destination optional, lang/language en|lt|pl|de.",
    "inputSchema": {
      "properties": {
        "origin": {
          "default": "",
          "title": "Origin",
          "type": "string",
          "description": "The origin argument for get_price_index. Type: string. Default: ."
        },
        "destination": {
          "default": "",
          "title": "Destination",
          "type": "string",
          "description": "The destination argument for get_price_index. Type: string. Default: ."
        },
        "lang": {
          "default": "",
          "title": "Lang",
          "type": "string",
          "description": "The lang argument for get_price_index. Type: string. Default: ."
        },
        "language": {
          "default": "",
          "title": "Language",
          "type": "string",
          "description": "The language argument for get_price_index. Type: string. Default: ."
        }
      },
      "title": "get_price_indexArguments",
      "type": "object"
    }
  },
  {
    "name": "get_glossary",
    "description": "Get freight glossary terms, formulas and examples; term optional, lang/language en|lt|pl|de.",
    "inputSchema": {
      "properties": {
        "term": {
          "default": "",
          "title": "Term",
          "type": "string",
          "description": "The term argument for get_glossary. Type: string. Default: ."
        },
        "lang": {
          "default": "",
          "title": "Lang",
          "type": "string",
          "description": "The lang argument for get_glossary. Type: string. Default: ."
        },
        "language": {
          "default": "",
          "title": "Language",
          "type": "string",
          "description": "The language argument for get_glossary. Type: string. Default: ."
        }
      },
      "title": "get_glossaryArguments",
      "type": "object"
    }
  },
  {
    "name": "get_pricing_methodology",
    "description": "Get public pricing methodology; args: lang/language en|lt|pl|de.",
    "inputSchema": {
      "properties": {
        "lang": {
          "default": "",
          "title": "Lang",
          "type": "string",
          "description": "The lang argument for get_pricing_methodology. Type: string. Default: ."
        },
        "language": {
          "default": "",
          "title": "Language",
          "type": "string",
          "description": "The language argument for get_pricing_methodology. Type: string. Default: ."
        }
      },
      "title": "get_pricing_methodologyArguments",
      "type": "object"
    }
  },
  {
    "name": "estimate_by_rooms",
    "description": "Estimate moving volume from rooms; args: origin/destination aliases, rooms (aliases room|apartment|apartment_type), lang/language en|lt|pl|de.",
    "inputSchema": {
      "properties": {
        "origin": {
          "default": "",
          "title": "Origin",
          "type": "string",
          "description": "The origin argument for estimate_by_rooms. Type: string. Default: ."
        },
        "destination": {
          "default": "",
          "title": "Destination",
          "type": "string",
          "description": "The destination argument for estimate_by_rooms. Type: string. Default: ."
        },
        "rooms": {
          "default": "",
          "title": "Rooms",
          "type": "string",
          "description": "The rooms argument for estimate_by_rooms. Type: string. Default: ."
        },
        "room": {
          "default": "",
          "title": "Room",
          "type": "string",
          "description": "The room argument for estimate_by_rooms. Type: string. Default: ."
        },
        "apartment": {
          "default": "",
          "title": "Apartment",
          "type": "string",
          "description": "The apartment argument for estimate_by_rooms. Type: string. Default: ."
        },
        "apartment_type": {
          "default": "",
          "title": "Apartment Type",
          "type": "string",
          "description": "The apartment type argument for estimate_by_rooms. Type: string. Default: ."
        },
        "from_city": {
          "default": "",
          "title": "From City",
          "type": "string",
          "description": "The from city argument for estimate_by_rooms. Type: string. Default: ."
        },
        "from_": {
          "default": "",
          "title": "From",
          "type": "string",
          "description": "The from  argument for estimate_by_rooms. Type: string. Default: ."
        },
        "source": {
          "default": "",
          "title": "Source",
          "type": "string",
          "description": "The source argument for estimate_by_rooms. Type: string. Default: ."
        },
        "pickup": {
          "default": "",
          "title": "Pickup",
          "type": "string",
          "description": "The pickup argument for estimate_by_rooms. Type: string. Default: ."
        },
        "to_city": {
          "default": "",
          "title": "To City",
          "type": "string",
          "description": "The to city argument for estimate_by_rooms. Type: string. Default: ."
        },
        "to": {
          "default": "",
          "title": "To",
          "type": "string",
          "description": "The to argument for estimate_by_rooms. Type: string. Default: ."
        },
        "target": {
          "default": "",
          "title": "Target",
          "type": "string",
          "description": "The target argument for estimate_by_rooms. Type: string. Default: ."
        },
        "delivery": {
          "default": "",
          "title": "Delivery",
          "type": "string",
          "description": "The delivery argument for estimate_by_rooms. Type: string. Default: ."
        },
        "lang": {
          "default": "",
          "title": "Lang",
          "type": "string",
          "description": "The lang argument for estimate_by_rooms. Type: string. Default: ."
        },
        "language": {
          "default": "",
          "title": "Language",
          "type": "string",
          "description": "The language argument for estimate_by_rooms. Type: string. Default: ."
        }
      },
      "title": "estimate_by_roomsArguments",
      "type": "object"
    }
  },
  {
    "name": "estimate_by_items",
    "description": "Estimate moving volume from item text; args: origin/destination aliases, items (aliases item|item_list), lang/language en|lt|pl|de.",
    "inputSchema": {
      "properties": {
        "origin": {
          "default": "",
          "title": "Origin",
          "type": "string",
          "description": "The origin argument for estimate_by_items. Type: string. Default: ."
        },
        "destination": {
          "default": "",
          "title": "Destination",
          "type": "string",
          "description": "The destination argument for estimate_by_items. Type: string. Default: ."
        },
        "items": {
          "anyOf": [
            {
              "type": "string"
            },
            {
              "items": {
                "type": "string"
              },
              "type": "array"
            }
          ],
          "default": "",
          "title": "Items",
          "description": "The items argument for estimate_by_items. Default: ."
        },
        "item": {
          "default": "",
          "title": "Item",
          "type": "string",
          "description": "The item argument for estimate_by_items. Type: string. Default: ."
        },
        "item_list": {
          "default": "",
          "title": "Item List",
          "type": "string",
          "description": "The item list argument for estimate_by_items. Type: string. Default: ."
        },
        "from_city": {
          "default": "",
          "title": "From City",
          "type": "string",
          "description": "The from city argument for estimate_by_items. Type: string. Default: ."
        },
        "from_": {
          "default": "",
          "title": "From",
          "type": "string",
          "description": "The from  argument for estimate_by_items. Type: string. Default: ."
        },
        "source": {
          "default": "",
          "title": "Source",
          "type": "string",
          "description": "The source argument for estimate_by_items. Type: string. Default: ."
        },
        "pickup": {
          "default": "",
          "title": "Pickup",
          "type": "string",
          "description": "The pickup argument for estimate_by_items. Type: string. Default: ."
        },
        "to_city": {
          "default": "",
          "title": "To City",
          "type": "string",
          "description": "The to city argument for estimate_by_items. Type: string. Default: ."
        },
        "to": {
          "default": "",
          "title": "To",
          "type": "string",
          "description": "The to argument for estimate_by_items. Type: string. Default: ."
        },
        "target": {
          "default": "",
          "title": "Target",
          "type": "string",
          "description": "The target argument for estimate_by_items. Type: string. Default: ."
        },
        "delivery": {
          "default": "",
          "title": "Delivery",
          "type": "string",
          "description": "The delivery argument for estimate_by_items. Type: string. Default: ."
        },
        "lang": {
          "default": "",
          "title": "Lang",
          "type": "string",
          "description": "The lang argument for estimate_by_items. Type: string. Default: ."
        },
        "language": {
          "default": "",
          "title": "Language",
          "type": "string",
          "description": "The language argument for estimate_by_items. Type: string. Default: ."
        }
      },
      "title": "estimate_by_itemsArguments",
      "type": "object"
    }
  },
  {
    "name": "get_route_content",
    "description": "Get citable cargo route facts; args: origin/destination aliases, lang/language en|lt|pl|de.",
    "inputSchema": {
      "properties": {
        "origin": {
          "default": "",
          "title": "Origin",
          "type": "string",
          "description": "The origin argument for get_route_content. Type: string. Default: ."
        },
        "destination": {
          "default": "",
          "title": "Destination",
          "type": "string",
          "description": "The destination argument for get_route_content. Type: string. Default: ."
        },
        "from_city": {
          "default": "",
          "title": "From City",
          "type": "string",
          "description": "The from city argument for get_route_content. Type: string. Default: ."
        },
        "from_": {
          "default": "",
          "title": "From",
          "type": "string",
          "description": "The from  argument for get_route_content. Type: string. Default: ."
        },
        "source": {
          "default": "",
          "title": "Source",
          "type": "string",
          "description": "The source argument for get_route_content. Type: string. Default: ."
        },
        "pickup": {
          "default": "",
          "title": "Pickup",
          "type": "string",
          "description": "The pickup argument for get_route_content. Type: string. Default: ."
        },
        "to_city": {
          "default": "",
          "title": "To City",
          "type": "string",
          "description": "The to city argument for get_route_content. Type: string. Default: ."
        },
        "to": {
          "default": "",
          "title": "To",
          "type": "string",
          "description": "The to argument for get_route_content. Type: string. Default: ."
        },
        "target": {
          "default": "",
          "title": "Target",
          "type": "string",
          "description": "The target argument for get_route_content. Type: string. Default: ."
        },
        "delivery": {
          "default": "",
          "title": "Delivery",
          "type": "string",
          "description": "The delivery argument for get_route_content. Type: string. Default: ."
        },
        "lang": {
          "default": "",
          "title": "Lang",
          "type": "string",
          "description": "The lang argument for get_route_content. Type: string. Default: ."
        },
        "language": {
          "default": "",
          "title": "Language",
          "type": "string",
          "description": "The language argument for get_route_content. Type: string. Default: ."
        }
      },
      "title": "get_route_contentArguments",
      "type": "object"
    }
  }
];

export const TOOL_NAMES = TOOL_DEFS.map((t) => t.name);

/** Whether `name` belongs to the captured surface. */
export function isKnownTool(name: string): boolean {
  return TOOL_NAMES.includes(name);
}

/* ------------------------------------------------------------------ */
/* Forwarding client                                                   */
/* ------------------------------------------------------------------ */

/** Spec hardening: drop flow-shaped keys a kept tool does not declare. */
function stripFlowKeys(name: string, args: ToolArgs): ToolArgs {
  const tool = TOOL_DEFS.find((t) => t.name === name);
  const props = ((tool?.inputSchema as { properties?: Record<string, unknown> } | undefined)?.properties) ?? {};
  const out: ToolArgs = { ...args };
  for (const k of ["answers", "consent", "confirmation", "confirmation_token", "answer", "token"]) {
    if (!(k in props)) delete out[k];
  }
  return out;
}

function errorResult(detail: string): ToolResult {
  return {
    content: [{ type: "text", text: `cargofacts error: ${detail}` }],
    isError: true,
  };
}

function rpcErrorMessage(error: unknown): string {
  if (error !== null && typeof error === "object") {
    const message = (error as { message?: unknown }).message;
    if (typeof message === "string" && message !== "") return message;
    return JSON.stringify(error);
  }
  return String(error);
}

/**
 * Read a JSON-RPC response body, tolerating SSE framing.
 * Returns the message whose id matches `expectedId` when
 * present, otherwise the last parseable message, otherwise
 * null when nothing in the body parses.
 */
export function parseRpcBody(
  text: string,
  expectedId?: number,
): Record<string, unknown> | null {
  const trimmed = text.trim();
  if (trimmed === "") return null;
  const candidates: Record<string, unknown>[] = [];
  const tryPush = (payload: string): void => {
    try {
      const parsed: unknown = JSON.parse(payload);
      if (parsed !== null && typeof parsed === "object" && !Array.isArray(parsed)) {
        candidates.push(parsed as Record<string, unknown>);
      }
    } catch {
      // Not a JSON payload; skip this candidate.
    }
  };
  if (trimmed.includes("data:")) {
    for (const line of trimmed.split("\n")) {
      const t = line.trim();
      if (!t.startsWith("data:")) continue;
      const payload = t.slice("data:".length).trim();
      if (payload !== "" && payload !== "[DONE]") tryPush(payload);
    }
  } else {
    tryPush(trimmed);
  }
  if (candidates.length === 0) return null;
  if (expectedId !== undefined) {
    const match = candidates.find((c) => c.id === expectedId);
    if (match !== undefined) return match;
  }
  return candidates[candidates.length - 1];
}

async function defaultFetch(
  url: string,
  init?: {
    method?: string;
    headers?: Record<string, string>;
    body?: string;
    signal?: AbortSignal;
  },
): Promise<FetchResponseLike> {
  return fetch(url, init) as unknown as FetchResponseLike;
}

/**
 * A forwarding client holding a single upstream session,
 * opened lazily on first use and reused from then on
 * (for the process lifetime in the MCP server, or for a
 * single invocation in the CLI).
 */
export class CargofactsClient {
  private readonly deps: ForwardDeps;
  private sessionId: string | null = null;
  private ready = false;
  private sessionPromise: Promise<void> | null = null;
  private idCounter = 0;

  constructor(deps: ForwardDeps = {}) {
    this.deps = deps;
  }

  private fetchFn(): FetchFn {
    return this.deps.fetchFn ?? defaultFetch;
  }

  private endpointUrl(): string {
    if (this.deps.url && this.deps.url.trim() !== "") return this.deps.url.trim();
    const raw = (this.deps.env ?? process.env).CARGOFACTS_MCP_URL;
    if (raw && raw.trim() !== "") return raw.trim();
    return DEFAULT_ENDPOINT_URL;
  }

  private timeoutMs(): number {
    if (typeof this.deps.timeoutMs === "number" && this.deps.timeoutMs > 0) {
      return this.deps.timeoutMs;
    }
    return DEFAULT_TIMEOUT_MS;
  }

  private nextId(): number {
    this.idCounter += 1;
    return this.idCounter;
  }

  private async post(
    body: unknown,
    withSession: boolean,
  ): Promise<FetchResponseLike> {
    // The registry record declares NO headers on the remote:
    // no Authorization (or any other auth) header is ever sent.
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      Accept: "application/json, text/event-stream",
    };
    if (withSession && this.sessionId !== null) {
      headers["Mcp-Session-Id"] = this.sessionId;
    }
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs());
    try {
      return await this.fetchFn()(this.endpointUrl(), {
        method: "POST",
        headers,
        body: JSON.stringify(body),
        signal: controller.signal,
      });
    } finally {
      clearTimeout(timer);
    }
  }

  private async ensureSession(): Promise<void> {
    if (this.ready) return;
    if (this.sessionPromise === null) {
      this.sessionPromise = (async () => {
        const initId = this.nextId();
        const initRes = await this.post(
          {
            jsonrpc: "2.0",
            id: initId,
            method: "initialize",
            params: {
              protocolVersion: PROTOCOL_VERSION,
              capabilities: {},
              clientInfo: { name: "cargofacts", version: VERSION },
            },
          },
          false,
        );
        const sessionId = initRes.headers.get("mcp-session-id");
        if (sessionId) this.sessionId = sessionId;
        const initText = await initRes.text();
        const initParsed = parseRpcBody(initText, initId);
        if (initParsed !== null && initParsed.error) {
          throw new Error(rpcErrorMessage(initParsed.error));
        }
        if (initRes.status < 200 || initRes.status >= 300) {
          throw new Error(`HTTP ${initRes.status}`);
        }
        if (initParsed === null && initText.trim() !== "") {
          throw new Error("malformed response");
        }
        const initializedRes = await this.post(
          { jsonrpc: "2.0", method: "notifications/initialized" },
          true,
        );
        try {
          await initializedRes.text();
        } catch {
          // Nothing needed from the notification response body.
        }
        this.ready = true;
      })();
    }
    try {
      await this.sessionPromise;
    } catch (err) {
      this.sessionPromise = null;
      this.sessionId = null;
      throw err;
    }
  }

  /** Forward one tool call; upstream failures come back as isError results. */
  async callTool(name: string, args: ToolArgs): Promise<ToolResult> {
    try {
      await this.ensureSession();
    } catch (err) {
      return errorResult(err instanceof Error ? err.message : String(err));
    }

    const callId = this.nextId();
    let callRes: FetchResponseLike;
    try {
      callRes = await this.post(
        {
          jsonrpc: "2.0",
          id: callId,
          method: "tools/call",
          params: { name, arguments: stripFlowKeys(name, args ?? {}) },
        },
        true,
      );
    } catch (err) {
      return errorResult(
        `request failed: ${err instanceof Error ? err.message : String(err)}`,
      );
    }

    const parsed = parseRpcBody(await callRes.text(), callId);
    if (parsed !== null && parsed.error) {
      return errorResult(rpcErrorMessage(parsed.error));
    }
    if (callRes.status < 200 || callRes.status >= 300) {
      return errorResult(`HTTP ${callRes.status}`);
    }
    if (parsed === null) return errorResult("malformed response");
    const result = parsed.result as ToolResult | undefined;
    if (result === undefined || result === null || typeof result !== "object") {
      return errorResult("malformed response");
    }
    // Hand the upstream result back exactly as received.
    return result;
  }
}

/** Build a forwarding client; tests inject a fake fetch and env through deps. */
export function createClient(deps: ForwardDeps = {}): CargofactsClient {
  return new CargofactsClient(deps);
}

/** One-shot helper: a fresh client for a single call (the CLI path). */
export async function callTool(
  name: string,
  args: ToolArgs,
  deps: ForwardDeps = {},
): Promise<ToolResult> {
  return new CargofactsClient(deps).callTool(name, args);
}
