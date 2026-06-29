import { useEffect, useMemo, useState } from 'react'
import './App.css'

const CHALLENGE_ROWS = [
  {
    trainer: 'Starter',
    picks: [
      { generation: 'Gen 1', apiName: 'charmander', label: 'Charmander' },
      { generation: 'Gen 2', apiName: 'cyndaquil', label: 'Cyndaquil' },
      { generation: 'Gen 3', apiName: 'treecko', label: 'Treecko' },
      { generation: 'Gen 4', apiName: 'turtwig', label: 'Turtwig' },
      { generation: 'Gen 5', apiName: 'tepig', label: 'Tepig' },
      { generation: 'Gen 6', apiName: 'froakie', label: 'Froakie' },
      { generation: 'Gen 7', apiName: 'litten', label: 'Litten' },
      { generation: 'Gen 8', apiName: 'scorbunny', label: 'Scorbunny' },
      { generation: 'Gen 9', apiName: 'fuecoco', label: 'Fuecoco' },
      { generation: 'Wildcard', apiName: 'popplio', label: 'Popplio' },
    ],
  },
  {
    trainer: 'Danny',
    picks: [
      
      { generation: 'Gen 2', apiName: 'natu', label: 'Natu' },
      { generation: 'Gen 3', apiName: 'poochyena', label: 'Poochyena' },
      { generation: 'Gen 4', apiName: 'rotom', label: 'Rotom' },
      { generation: 'Gen 5', apiName: 'gothita', label: 'Gothita' },
      { generation: 'Gen 6', apiName: 'furfrou', label: 'Furfrou' },
      {
        generation: 'Gen 7',
        apiName: 'sandshrew-alola',
        label: 'Alolan Sandshrew',
      },
      { generation: 'Gen 8', apiName: 'gossifleur', label: 'Gossifleur' },
      { generation: 'Gen 9', apiName: 'charcadet', label: 'Charcadet' },
      { generation: 'Wildcard', apiName: 'togepi', label: 'Togepi' },
    ],
  },
  {
    trainer: 'Joe',
    picks: [
      { generation: 'Gen 1', apiName: 'venonat', label: 'Venonat' },
      { generation: 'Gen 1', apiName: 'magikarp', label: 'Magikarp' },
      { generation: 'Gen 2', apiName: 'pichu', label: 'Pichu' },
      { generation: 'Gen 3', apiName: 'meditite', label: 'Meditite' },
      { generation: 'Gen 4', apiName: 'happiny', label: 'Happiny' },
      { generation: 'Gen 5', apiName: 'vullaby', label: 'Vullaby' },
      { generation: 'Gen 6', apiName: 'phantump', label: 'Phantump' },
      { generation: 'Gen 7', apiName: 'crabrawler', label: 'Crabrawler' },
      {
        generation: 'Gen 8',
        apiName: 'ponyta-galar',
        label: 'Galarian Ponyta',
      },
      { generation: 'Gen 9', apiName: 'quaxly', label: 'Quaxly' },
      { generation: 'Wildcard', apiName: 'pawmi', label: 'Pawmi' },
    ],
  },
  {
    trainer: 'Thomas',
    picks: [
      { generation: 'Gen 1', apiName: 'ekans', label: 'Ekans' },
      { generation: 'Gen 2', apiName: 'cleffa', label: 'Cleffa' },
      { generation: 'Gen 3', apiName: 'electrike', label: 'Electrike' },
      { generation: 'Gen 4', apiName: 'starly', label: 'Starly' },
      { generation: 'Gen 5', apiName: 'tympole', label: 'Tympole' },
      { generation: 'Gen 6', apiName: 'hawlucha', label: 'Hawlucha' },
      { generation: 'Gen 7', apiName: 'bruxish', label: 'Bruxish' },
      {
        generation: 'Gen 8',
        apiName: 'meowth-galar',
        label: 'Galarian Meowth',
      },
      { generation: 'Gen 9', apiName: 'gimmighoul', label: 'Gimmighoul' },
      { generation: 'Wildcard', apiName: 'rockruff', label: 'Rockruff' },
    ],
  },
]

const GENERATION_ORDER = {
  'Gen 1': 1,
  'Gen 2': 2,
  'Gen 3': 3,
  'Gen 4': 4,
  'Gen 5': 5,
  'Gen 6': 6,
  'Gen 7': 7,
  'Gen 8': 8,
  'Gen 9': 9,
  Wildcard: 10,
}

function App() {
  const [pokemonList, setPokemonList] = useState([])
  const [search, setSearch] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let ignore = false

    async function fetchPokemon() {
      setIsLoading(true)
      setError('')

      try {
        const requests = CHALLENGE_ROWS.flatMap((row) =>
          row.picks.map(async (pick) => {
            const response = await fetch(
              `https://pokeapi.co/api/v2/pokemon/${pick.apiName}`,
            )

            if (!response.ok) {
              throw new Error(`Could not load ${pick.label}`)
            }

            const data = await response.json()

            return {
              id: data.id,
              apiName: pick.apiName,
              name: pick.label,
              generation: pick.generation,
              trainer: row.trainer,
              sprite:
                data.sprites.other['official-artwork'].front_default ||
                data.sprites.front_default,
              types: data.types.map((entry) => entry.type.name),
            }
          }),
        )

        const loadedPokemon = await Promise.all(requests)

        if (!ignore) {
          setPokemonList(loadedPokemon)
        }
      } catch {
        if (!ignore) {
          setError('PokeAPI could not be reached. Try refreshing in a moment.')
        }
      } finally {
        if (!ignore) {
          setIsLoading(false)
        }
      }
    }

    fetchPokemon()

    return () => {
      ignore = true
    }
  }, [])

  const filteredPokemon = useMemo(
    () =>
      pokemonList.filter((pokemon) =>
        pokemon.name.toLowerCase().includes(search.trim().toLowerCase()),
      ),
    [pokemonList, search],
  )

  const sortedPokemon = useMemo(() => {
    return [...filteredPokemon].sort((a, b) => {
      const generationDelta =
        (GENERATION_ORDER[a.generation] ?? 99) - (GENERATION_ORDER[b.generation] ?? 99)

      if (generationDelta !== 0) {
        return generationDelta
      }

      return a.name.localeCompare(b.name)
    })
  }, [filteredPokemon])

  return (
    <main className="page-shell">
      <header className="hero">
        <p className="eyebrow">⚓ The Rogue Regatta ⚓ </p>
        <h1>The 40 Pokemon to choose from!</h1>
        <p className="subtitle">
          Choose from these pokemon in Pokerougue! https://pokerogue.net/
        </p>
        <div className="hero-controls">
          <label className="search-wrap" htmlFor="pokemon-search">
            Search
            <input
              id="pokemon-search"
              type="search"
              value={search}
              placeholder="Type a Pokemon name..."
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>
        </div>
      </header>

      {isLoading && (
        <section className="status-panel" aria-live="polite">
          Summoning Pokemon from the PokeAPI...
        </section>
      )}

      {!isLoading && error && (
        <section className="status-panel error" aria-live="polite">
          {error}
        </section>
      )}

      {!isLoading && !error && (
        <>
          <section className="summary-line">
            Showing {filteredPokemon.length} of 40 Pokemon
          </section>

          <section className="pokemon-grid" aria-live="polite">
            {sortedPokemon.map((pokemon) => (
              <article key={pokemon.apiName} className="pokemon-card">
                <div className="image-wrap">
                  {pokemon.sprite ? (
                    <img
                      src={pokemon.sprite}
                      alt={pokemon.name}
                      width="170"
                      height="170"
                      loading="lazy"
                    />
                  ) : (
                    <div className="fallback-icon" aria-hidden="true">
                      ?
                    </div>
                  )}
                </div>
                <h3>{pokemon.name}</h3>
                <p className="pokemon-id">
                  {pokemon.generation} - #{String(pokemon.id).padStart(4, '0')}
                </p>
                <div className="type-list">
                  {pokemon.types.map((typeName) => (
                    <span key={typeName} className="type-chip">
                      {typeName}
                    </span>
                  ))}
                </div>
              </article>
            ))}
          </section>

          {filteredPokemon.length === 0 && (
            <section className="status-panel">No matches for that search.</section>
          )}
        </>
      )}

      <footer className="page-footer">
        Data source:
        <a href="https://pokeapi.co/" target="_blank" rel="noreferrer">
          PokeAPI
        </a>
      </footer>
    </main>
  )
}

export default App
