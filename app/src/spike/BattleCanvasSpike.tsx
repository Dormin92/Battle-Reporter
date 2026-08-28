import { useEffect, useRef, useState } from 'react'
import { Stage, Layer, Rect, Circle, RegularPolygon, Group, Transformer } from 'react-konva'
import type Konva from 'konva'

/**
 * Throwaway spike for the Konva pre-work item in ROADMAP.md.
 * Validates: Squad (Group) -> ModelToken (Group) nesting, default squad-drag
 * vs. per-model "edit formation" dragging, rotation at both levels, and a
 * facing-indicator wedge that inherits rotation from its parent token.
 * See docs/ARCHITECTURE.md#squad--individual-model-editing and
 * docs/ARCHITECTURE.md#facing-indicator-rendering.
 */

const FOOTPRINT_RADIUS = 16
const WEDGE_RADIUS = 7
const STAGE_WIDTH = 900
const STAGE_HEIGHT = 600

interface ModelTokenState {
  id: string
  x: number
  y: number
  rotation: number
}

interface SquadState {
  id: string
  x: number
  y: number
  rotation: number
  color: string
  models: ModelTokenState[]
}

type Selection = { type: 'squad'; id: string } | { type: 'model'; id: string } | null

function makeDefaultFormation(count: number): ModelTokenState[] {
  const spacing = FOOTPRINT_RADIUS * 2 + 8
  const perRow = Math.ceil(Math.sqrt(count))
  const rowCountTotal = Math.ceil(count / perRow)
  const models: ModelTokenState[] = []
  for (let i = 0; i < count; i++) {
    const row = Math.floor(i / perRow)
    const col = i % perRow
    const modelsInThisRow = Math.min(perRow, count - row * perRow)
    const rowWidth = (modelsInThisRow - 1) * spacing
    models.push({
      id: `model-${i}`,
      x: col * spacing - rowWidth / 2,
      y: row * spacing - ((rowCountTotal - 1) * spacing) / 2,
      rotation: 0,
    })
  }
  return models
}

function initialSquad(): SquadState {
  return {
    id: 'squad-1',
    x: STAGE_WIDTH / 2,
    y: STAGE_HEIGHT / 2,
    rotation: 0,
    color: '#3b6fd4',
    models: makeDefaultFormation(5),
  }
}

export default function BattleCanvasSpike() {
  const [squad, setSquad] = useState<SquadState>(initialSquad)
  const [editingFormation, setEditingFormation] = useState(false)
  const [formation, setFormation] = useState<'default' | 'custom'>('default')
  const [selection, setSelection] = useState<Selection>(null)

  const nodeRefs = useRef<Record<string, Konva.Node>>({})
  const transformerRef = useRef<Konva.Transformer>(null)

  useEffect(() => {
    const transformer = transformerRef.current
    if (!transformer) return
    const key = selection ? (selection.type === 'squad' ? 'squad' : `model-${selection.id}`) : null
    const node = key ? nodeRefs.current[key] : undefined
    transformer.nodes(node ? [node] : [])
    transformer.getLayer()?.batchDraw()
  }, [selection, editingFormation])

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setSelection(null)
        setEditingFormation(false)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  function updateModel(id: string, patch: Partial<ModelTokenState>) {
    setSquad((s) => ({
      ...s,
      models: s.models.map((m) => (m.id === id ? { ...m, ...patch } : m)),
    }))
    setFormation('custom')
  }

  function resetFormation() {
    setSquad((s) => ({ ...s, models: makeDefaultFormation(s.models.length) }))
    setFormation('default')
    setSelection(null)
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12, padding: 16, alignItems: 'center' }}>
      <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap', maxWidth: STAGE_WIDTH }}>
        <button
          type="button"
          onClick={() => {
            setEditingFormation((v) => !v)
            setSelection(null)
          }}
        >
          {editingFormation ? 'Done editing formation' : 'Edit formation'}
        </button>
        <button type="button" onClick={resetFormation}>
          Reset to default formation
        </button>
        <span>Formation: <strong>{formation}</strong></span>
        <span style={{ color: '#666', fontSize: 14 }}>
          {editingFormation
            ? 'Drag/rotate individual models. Click empty space or Esc to finish.'
            : 'Drag the squad to move it, or double-click it to edit formation. Click it to select and rotate the whole group.'}
        </span>
      </div>

      <Stage
        width={STAGE_WIDTH}
        height={STAGE_HEIGHT}
        style={{ border: '1px solid #ccc' }}
        onClick={() => setSelection(null)}
      >
        <Layer>
          <Rect x={0} y={0} width={STAGE_WIDTH} height={STAGE_HEIGHT} fill="#dfe7d8" />

          <Group
            x={squad.x}
            y={squad.y}
            rotation={squad.rotation}
            draggable={!editingFormation}
            ref={(node) => {
              if (node) nodeRefs.current['squad'] = node
            }}
            onClick={(e) => {
              if (editingFormation) return
              e.cancelBubble = true
              setSelection({ type: 'squad', id: squad.id })
            }}
            onDblClick={(e) => {
              e.cancelBubble = true
              setEditingFormation(true)
              setSelection(null)
            }}
            onDragEnd={(e) => {
              setSquad((s) => ({ ...s, x: e.target.x(), y: e.target.y() }))
            }}
            onTransformEnd={(e) => {
              setSquad((s) => ({ ...s, rotation: e.target.rotation() }))
            }}
          >
            {squad.models.map((model) => (
              <Group
                key={model.id}
                x={model.x}
                y={model.y}
                rotation={model.rotation}
                draggable={editingFormation}
                ref={(node) => {
                  if (node) nodeRefs.current[`model-${model.id}`] = node
                }}
                onClick={(e) => {
                  if (!editingFormation) return
                  e.cancelBubble = true
                  setSelection({ type: 'model', id: model.id })
                }}
                onDragEnd={(e) => {
                  e.cancelBubble = true
                  updateModel(model.id, { x: e.target.x(), y: e.target.y() })
                }}
                onTransformEnd={(e) => {
                  e.cancelBubble = true
                  updateModel(model.id, { rotation: e.target.rotation() })
                }}
              >
                <Circle radius={FOOTPRINT_RADIUS} fill={squad.color} stroke="#1a1a1a" strokeWidth={1.5} />
                <RegularPolygon
                  sides={3}
                  radius={WEDGE_RADIUS}
                  y={-FOOTPRINT_RADIUS}
                  fill="#ffffffdd"
                  stroke="#1a1a1a"
                  strokeWidth={1}
                  listening={false}
                />
              </Group>
            ))}
          </Group>

          <Transformer ref={transformerRef} resizeEnabled={false} rotateAnchorOffset={20} />
        </Layer>
      </Stage>
    </div>
  )
}
