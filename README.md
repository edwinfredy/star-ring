# StarRing

StarRing is an interactive 3D sky explorer. Choose a location and explore when bright stars rise and set. The site is published at [starring.edwinfredy.com](https://starring.edwinfredy.com).

This project is built using React, TypeScript, Three.js, React Three Fiber and Vite.

## Getting started

Install [Node.js](https://nodejs.org/) 20.19+ or 22.12+ and npm, then install the project dependencies:

```sh
npm install
```

Start the local development server:

```sh
npm run dev
```

## Build and lint

Create a production build in `dist/`:

```sh
npm run build
```

Run the linter:

```sh
npm run lint
```

## Contributing

Contributions are welcome. For substantial changes, open an issue first to discuss the approach. Before submitting a pull request, run `npm run lint` and `npm run build`, and describe the change and any relevant testing.

## Credits

City data sourced from <a href="https://bamwor.com"> World Cities Dataset 2026</a> by Bamwor, based on GeoNames.
Licensed under <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. (Modified for this project).

Star data sourced from the <a href="https://simbad.cfa.harvard.edu/simbad/">SIMBAD Astronomical Database</a>.
Licensed under <a href="https://opendatacommons.org/licenses/odbl/1-0/">Open Database License v1.0</a>. (Modified for this Project).

3-D asset(s) sourced from <a href="https://science.nasa.gov/3d-resources/">NASA 3D Resources</a>.
Available in the public domain. (Modified for this project).

## Bright Star Catalogue

This project references stars via the <a href="https://cdsarc.cds.unistra.fr/viz-bin/cat/V/50">Bright Star Catalogue</a> (also known as Yale Bright Star Catalogue), and can be used to identify all objects with a magnitude of 6.5 or brighter, which includes 9095 stars, 11 novae or supernovae and 4 non-stellar objects. Stars are referenced in the BSC with the prefix '<b>HR</b>' (which stands for 'Harvard Revised').

The catalogue was originally published in 1908.
