// Dyad contributors, Apache 2.0. Zip Build: write tags only, no logging or path resolution.
const normalizePath=x=>x,logger={warn(){}};
/**
 * XML escape/unescape utilities for dyad tags.
 *
 * When serializing dyad tags, we escape special characters to prevent
 * breaking the tag structure. When deserializing (parsing), we need
 * to unescape these characters to get the original values.
 */

/**
 * Escapes special characters in XML attribute values.
 * Handles: & " < >
 */
function escapeXmlAttr(str                           )         {
  if (str == null) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

/**
 * Unescapes XML attribute values.
 * Note: Order matters - &amp; must be unescaped last to avoid double-unescaping.
 */
function unescapeXmlAttr(str        )         {
  return str
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&");
}

/**
 * Escapes special characters in XML content (text between tags).
 * Handles: & < >
 */
function escapeXmlContent(str                           )         {
  if (str == null) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

/**
 * Unescapes XML content values.
 * Note: Order matters - &amp; must be unescaped last to avoid double-unescaping.
 */
function unescapeXmlContent(str        )         {
  return str.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
}
                       
               
                  
                       
 

function escapeRegexLiteral(value        )         {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Parse `<tagName path="..." description="...">content</tagName>` occurrences
 * into file tags. Used for `<dyad-write>`: a `path`/`description` plus a body
 * with optional surrounding markdown fences.
 */
function parseDyadFileTags(
  fullResponse        ,
  tagName        ,
)                {
  const escapedTagName = escapeRegexLiteral(tagName);
  const tagRegex = new RegExp(
    `<${escapedTagName}([^>]*)>([\\s\\S]*?)</${escapedTagName}>`,
    "gi",
  );
  const pathRegex = /path="([^"]+)"/;
  const descriptionRegex = /description="([^"]+)"/;

  let match;
  const tags                = [];

  while ((match = tagRegex.exec(fullResponse)) !== null) {
    const attributesString = match[1];
    let content = unescapeXmlContent(match[2].trim());

    const pathMatch = pathRegex.exec(attributesString);
    const descriptionMatch = descriptionRegex.exec(attributesString);

    if (pathMatch && pathMatch[1]) {
      const path = unescapeXmlAttr(pathMatch[1]);
      const description = descriptionMatch?.[1]
        ? unescapeXmlAttr(descriptionMatch[1])
        : undefined;

      const contentLines = content.split("\n");
      if (contentLines[0]?.startsWith("```")) {
        contentLines.shift();
      }
      if (contentLines[contentLines.length - 1]?.startsWith("```")) {
        contentLines.pop();
      }
      content = contentLines.join("\n");

      tags.push({ path: normalizePath(path), content, description });
    } else {
      logger.warn(
        `Found <${tagName}> tag without a valid 'path' attribute:`,
        match[0],
      );
    }
  }
  return tags;
}

function getDyadWriteTags(fullResponse        )                {
  return parseDyadFileTags(fullResponse, "dyad-write");
}
module.exports=getDyadWriteTags