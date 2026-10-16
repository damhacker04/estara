import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const packagePath =
  /(?:^|[/\\])(?:braces(?:@|[/\\]|$)|micromatch(?:@|[/\\]|$)|fast-glob(?:@|[/\\]|$)|eslint-config-next(?:@|[/\\]|$))/i;
const bundleReference =
  /node_modules[/\\](?:braces|micromatch|fast-glob)(?:[/\\]|@)|braces@3\.0\.3|braces[/\\]lib[/\\](?:parse|compile|expand)/i;

function filesIn(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    return entry.isDirectory() ? filesIn(path) : [path];
  });
}

export function verifyProductionGraph(graph) {
  if (!Array.isArray(graph) || graph.length !== 1 || typeof graph[0]?.name !== 'string') {
    throw new Error('Invalid production dependency graph.');
  }
  function inspect(dependencies) {
    for (const [name, dependency] of Object.entries(dependencies ?? {})) {
      if (name === 'braces' || dependency.name === 'braces') {
        throw new Error('braces is present in the production dependency graph.');
      }
      inspect(dependency.dependencies);
      inspect(dependency.optionalDependencies);
    }
  }
  for (const project of graph) {
    inspect(project.dependencies);
    inspect(project.optionalDependencies);
  }
}

export function verifyRuntime(buildDirectory) {
  if (!readFileSync(join(buildDirectory, 'BUILD_ID'), 'utf8').trim()) {
    throw new Error('Missing production build ID.');
  }
  const server = join(buildDirectory, 'server');
  const manifest = JSON.parse(readFileSync(join(server, 'app-paths-manifest.json'), 'utf8'));
  const routes = Object.values(manifest);
  if (!routes.length || !routes.every((route) => typeof route === 'string')) {
    throw new Error('Invalid application route manifest.');
  }
  const required = [
    join(buildDirectory, 'next-server.js.nft.json'),
    join(buildDirectory, 'next-minimal-server.js.nft.json'),
    ...routes.map((route) => join(server, `${route}.nft.json`)),
  ];
  if (required.some((path) => !existsSync(path))) {
    throw new Error('Missing runtime trace; the exception cannot be applied.');
  }
  const traces = [
    ...new Set([...required, ...filesIn(server).filter((p) => p.endsWith('.nft.json'))]),
  ];
  let tracedFiles = 0;
  for (const path of traces) {
    const trace = JSON.parse(readFileSync(path, 'utf8'));
    if (!Array.isArray(trace.files) || !trace.files.length || trace.additionalRoots) {
      throw new Error('Unsupported or empty runtime trace; manual review required.');
    }
    // Turbopack emits [fileIndex, target] tuples; also accept the documented map.
    const links = Array.isArray(trace.symlinks)
      ? trace.symlinks
      : Object.entries(trace.symlinks ?? {}).map(([index, target]) => [Number(index), target]);
    if (
      links.some(
        (link) =>
          !Array.isArray(link) ||
          link.length !== 2 ||
          !Number.isInteger(link[0]) ||
          link[0] < 0 ||
          link[0] >= trace.files.length ||
          typeof link[1] !== 'string',
      )
    ) {
      throw new Error('Unsupported runtime symlink format; manual review required.');
    }
    const paths = [...trace.files, ...links.map((link) => link[1])];
    if (paths.some((file) => typeof file !== 'string' || packagePath.test(file))) {
      throw new Error('Lint dependency or invalid path found in runtime traces.');
    }
    tracedFiles += trace.files.length;
  }
  const bundles = [...filesIn(server), ...filesIn(join(buildDirectory, 'static'))].filter((p) =>
    /\.(?:js|mjs|cjs|map)$/.test(p),
  );
  if (!bundles.length) throw new Error('Missing production bundles.');
  for (const path of bundles) {
    if (bundleReference.test(readFileSync(path, 'utf8'))) {
      throw new Error('Lint dependency reference found in a production bundle.');
    }
  }
  return { traces: traces.length, tracedFiles, bundles: bundles.length };
}
