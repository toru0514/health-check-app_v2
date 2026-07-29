interface Props {
  query: string
  matchCount: number
  onChange: (q: string) => void
}

export function SearchBar({ query, matchCount, onChange }: Props) {
  return (
    <div className="search-bar">
      <input
        type="search"
        role="searchbox"
        placeholder="名前・型式・品番で検索"
        value={query}
        onChange={(e) => onChange(e.target.value)}
      />
      {query.trim() !== '' && (
        <span className="match-count">{matchCount} 件一致</span>
      )}
    </div>
  )
}
