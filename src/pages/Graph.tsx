import { useEffect, useRef, useCallback } from 'react'
import * as d3 from 'd3'
import { useVault } from '@/store/vault'
import { computeConfidence, confidenceColor, CATEGORY_COLORS } from '@/lib/confidence'
import type { GraphNode, GraphLink, Note } from '@/types'

export function Graph() {
  const vault = useVault((s) => s.vault)
  const notes = vault?.notes ?? []
  const svgRef = useRef<SVGSVGElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  const buildGraph = useCallback(() => {
    const nodes: GraphNode[] = notes.map((n) => ({
      id: n.id,
      title: n.title,
      confidence: computeConfidence(n),
      category: n.category,
    }))

    const links: GraphLink[] = []
    notes.forEach((n: Note) => {
      n.evidenceFor.forEach((targetId) => {
        if (notes.find((x) => x.id === targetId)) {
          links.push({ source: n.id, target: targetId, type: 'supports' })
        }
      })
      n.evidenceAgainst.forEach((targetId) => {
        if (notes.find((x) => x.id === targetId)) {
          links.push({ source: n.id, target: targetId, type: 'contradicts' })
        }
      })
    })
    return { nodes, links }
  }, [notes])

  useEffect(() => {
    const svg = svgRef.current
    const container = containerRef.current
    if (!svg || !container) return

    const { nodes, links } = buildGraph()
    const W = container.clientWidth
    const H = container.clientHeight || 520

    d3.select(svg).selectAll('*').remove()
    svg.setAttribute('width', String(W))
    svg.setAttribute('height', String(H))

    const g = d3.select(svg).append('g')

    // Zoom
    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.3, 3])
      .on('zoom', (event) => {
        g.attr('transform', event.transform)
      })
    d3.select(svg).call(zoom)

    if (nodes.length === 0) {
      d3.select(svg).append('text')
        .attr('x', W / 2).attr('y', H / 2)
        .attr('text-anchor', 'middle')
        .attr('fill', '#334155')
        .attr('font-size', '13px')
        .text('No notes yet. Add notes and link them as evidence.')
      return
    }

    const sim = d3.forceSimulation<GraphNode>(nodes)
      .force('link', d3.forceLink<GraphNode, GraphLink>(links).id((d) => d.id).distance(120))
      .force('charge', d3.forceManyBody().strength(-300))
      .force('center', d3.forceCenter(W / 2, H / 2))
      .force('collision', d3.forceCollide(40))

    // Links
    const link = g.append('g')
      .selectAll('line')
      .data(links)
      .join('line')
      .attr('stroke', (d) => d.type === 'supports' ? '#22c55e' : '#ef4444')
      .attr('stroke-opacity', 0.4)
      .attr('stroke-width', 1.5)
      .attr('stroke-dasharray', (d) => d.type === 'contradicts' ? '4,3' : 'none')

    // Node groups
    const node = g.append('g')
      .selectAll('g')
      .data(nodes)
      .join('g')
      .attr('cursor', 'pointer')

    const drag = d3.drag<SVGGElement, GraphNode>()
      .on('start', (event, d) => {
        if (!event.active) sim.alphaTarget(0.3).restart()
        d.fx = d.x; d.fy = d.y
      })
      .on('drag', (event, d) => { d.fx = event.x; d.fy = event.y })
      .on('end', (event, d) => {
        if (!event.active) sim.alphaTarget(0)
        d.fx = null; d.fy = null
      })

    node.call(drag as never)

    // Outer ring (confidence)
    node.append('circle')
      .attr('r', 24)
      .attr('fill', 'none')
      .attr('stroke', (d) => confidenceColor(d.confidence))
      .attr('stroke-width', 2)
      .attr('stroke-opacity', 0.6)

    // Inner circle (category color)
    node.append('circle')
      .attr('r', 18)
      .attr('fill', (d) => `${CATEGORY_COLORS[d.category]}20`)
      .attr('stroke', (d) => CATEGORY_COLORS[d.category])
      .attr('stroke-width', 1)
      .attr('stroke-opacity', 0.5)

    // Confidence arc
    node.append('path')
      .attr('fill', 'none')
      .attr('stroke', (d) => confidenceColor(d.confidence))
      .attr('stroke-width', 2.5)
      .attr('stroke-linecap', 'round')
      .attr('d', (d) => {
        const r = 24
        const pct = d.confidence / 100
        const angle = pct * 2 * Math.PI - Math.PI / 2
        const x = r * Math.cos(angle)
        const y = r * Math.sin(angle)
        const large = pct > 0.5 ? 1 : 0
        if (pct >= 0.999) return `M 0 ${-r} A ${r} ${r} 0 1 1 0.001 ${-r}`
        return `M 0 ${-r} A ${r} ${r} 0 ${large} 1 ${x} ${y}`
      })

    // Label
    node.append('text')
      .attr('text-anchor', 'middle')
      .attr('dy', 38)
      .attr('fill', '#94a3b8')
      .attr('font-size', '10px')
      .attr('font-family', 'Inter, sans-serif')
      .text((d) => d.title.length > 18 ? d.title.slice(0, 16) + '…' : d.title)

    sim.on('tick', () => {
      link
        .attr('x1', (d) => (d.source as GraphNode).x ?? 0)
        .attr('y1', (d) => (d.source as GraphNode).y ?? 0)
        .attr('x2', (d) => (d.target as GraphNode).x ?? 0)
        .attr('y2', (d) => (d.target as GraphNode).y ?? 0)
      node.attr('transform', (d) => `translate(${d.x ?? 0},${d.y ?? 0})`)
    })

    return () => { sim.stop() }
  }, [buildGraph])

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <p className="section-label mb-3">03 Graph</p>
        <h1 className="text-3xl font-bold tracking-tight text-white" style={{ fontFamily: 'Montserrat' }}>
          Knowledge Graph
        </h1>
        <p className="text-xs text-slate-600 mt-1">Nodes colored by confidence. Green edges = supports, red dashed = contradicts.</p>
      </div>

      <div className="glass-panel-static rounded-2xl overflow-hidden" ref={containerRef} style={{ height: 520 }}>
        <svg ref={svgRef} className="w-full h-full" />
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-4 text-[10px] text-slate-600 uppercase tracking-widest">
        {[
          { color: '#22c55e', label: 'High confidence (≥80%)' },
          { color: '#eab308', label: 'Fading (40–60%)' },
          { color: '#ef4444', label: 'Critical (<20%)' },
          { color: '#22c55e', label: 'Supports', dashed: false, line: true },
          { color: '#ef4444', label: 'Contradicts', dashed: true, line: true },
        ].map(({ color, label, dashed, line }) => (
          <div key={label} className="flex items-center gap-2">
            {line ? (
              <svg width="24" height="4">
                <line
                  x1="0" y1="2" x2="24" y2="2"
                  stroke={color} strokeWidth="2"
                  strokeDasharray={dashed ? '4,2' : 'none'}
                />
              </svg>
            ) : (
              <div className="w-3 h-3 rounded-full" style={{ background: color }} />
            )}
            {label}
          </div>
        ))}
      </div>
    </div>
  )
}
