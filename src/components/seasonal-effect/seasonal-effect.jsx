import Snowfall from 'react-snowfall'
import { useTheme } from '../../theme/theme-context.jsx'

// Set to false when the winter effect is out of season.
const ENABLE_WINTER_EFFECT = true

export function SeasonalEffect() {
  const { isDark } = useTheme()
  if (!ENABLE_WINTER_EFFECT) return null

  return (
    <div className="winter-snowfall" aria-hidden="true">
      <Snowfall
        color={isDark ? '#FAFAFA' : '#525252'}
        snowflakeCount={80}
        speed={[0.5, 1.5]}
        wind={[-0.5, 0.5]}
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
      />
    </div>
  )
}
