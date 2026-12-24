import type { NextConfig } from "next";
const config: NextConfig = {
  // Node libraries that read files; bundling them breaks their dynamic requires.
  serverExternalPackages: ["mammoth", "word-extractor", "unpdf", "@electric-sql/pglite", "pg", "nodemailer"],
  poweredByHeader: false,
  // The development badge covers the editor's Write button on phones. Errors still show.
  devIndicators: false,
};
export default config;
