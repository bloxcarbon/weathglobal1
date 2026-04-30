import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import { Billionaire } from '../types';

// Extended coordinates for more global coverage
const COUNTRY_COORDS: Record<string, [number, number]> = {
  "USA": [-95.7129, 37.0902],
  "France": [2.2137, 46.2276],
  "India": [78.9629, 20.5937],
  "China": [104.1954, 35.8617],
  "Mexico": [-102.5528, 23.6345],
  "Spain": [-3.7492, 40.4637],
  "Canada": [-106.3468, 56.1304],
  "Germany": [10.4515, 51.1657],
  "Japan": [138.2529, 36.2048],
  "UK": [-3.4360, 55.3781],
  "Brazil": [-51.9253, -14.2350],
  "Italy": [12.5674, 41.8719],
  "Switzerland": [8.2275, 46.8182],
  "Hong Kong": [114.1694, 22.3193],
  "Russia": [105.3188, 61.5240],
  "Australia": [133.7751, -25.2744],
  "Singapore": [103.8198, 1.3521],
  "Sweden": [18.6435, 60.1282],
  "Israel": [34.8516, 31.0461],
  "Indonesia": [113.9213, -0.7893],
  "Nigeria": [8.6753, 9.0820],
  "Turkey": [35.2433, 38.9637],
  "United Arab Emirates": [53.8478, 23.4241]
};

export const BillionaireMap: React.FC<{ billionaires: Billionaire[] }> = ({ billionaires }) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const [tooltip, setTooltip] = useState<{ x: number, y: number, content: string } | null>(null);

  useEffect(() => {
    if (!svgRef.current) return;

    const width = 1000;
    const height = 500;
    const svg = d3.select(svgRef.current)
      .attr("viewBox", `0 0 ${width} ${height}`);

    svg.selectAll("*").remove();

    // Projection for world map
    const projection = d3.geoMercator()
      .scale(160)
      .translate([width / 2, height / 1.4]);

    const path = d3.geoPath().projection(projection);

    // Fetch and draw world map
    d3.json("https://raw.githubusercontent.com/holtzy/D3-graph-gallery/master/DATA/world.geojson").then((data: any) => {
      // Draw countries
      svg.append("g")
        .selectAll("path")
        .data(data.features)
        .enter()
        .append("path")
        .attr("d", path)
        .attr("fill", "#111827")
        .attr("stroke", "#374151")
        .attr("stroke-width", 0.5)
        .attr("opacity", 0.8);

      // Billionaire Data processed - Limit to top 200 for better distribution
      const countryCounts: Record<string, number> = {};
      billionaires.slice(0, 200).forEach(b => {
        countryCounts[b.country] = (countryCounts[b.country] || 0) + 1;
      });

      // Map billionaires to coordinates
      const markers = Object.entries(countryCounts).map(([country, count]) => ({
        country,
        count,
        coords: COUNTRY_COORDS[country] || [0, 0]
      })).filter(m => m.coords[0] !== 0);

      const radiusScale = d3.scaleSqrt()
        .domain([0, d3.max(markers, d => d.count) || 10])
        .range([4, 30]);

      // Add markers
      const markerGroups = svg.append("g")
        .selectAll("g")
        .data(markers)
        .enter()
        .append("g")
        .attr("transform", d => {
          const projected = projection(d.coords);
          return projected ? `translate(${projected[0]}, ${projected[1]})` : "";
        });

      // Ambient pulse
      markerGroups.append("circle")
        .attr("r", d => radiusScale(d.count))
        .attr("fill", "#fbbf24")
        .attr("opacity", 0.4)
        .append("animate")
        .attr("attributeName", "r")
        .attr("values", (d: any) => `${radiusScale(d.count)}; ${radiusScale(d.count) * 2.5}; ${radiusScale(d.count)}`)
        .attr("dur", "4s")
        .attr("repeatCount", "indefinite");

      markerGroups.append("circle")
        .attr("r", d => radiusScale(d.count) * 3)
        .attr("fill", "#fbbf24")
        .attr("opacity", 0.05)
        .append("animate")
        .attr("attributeName", "opacity")
        .attr("values", "0.1; 0; 0.1")
        .attr("dur", "6s")
        .attr("repeatCount", "indefinite");

      // Main interactive circle
      markerGroups.append("circle")
        .attr("r", d => radiusScale(d.count))
        .attr("fill", "#fbbf24")
        .attr("stroke", "#ffffff")
        .attr("stroke-width", 1.5)
        .attr("cursor", "pointer")
        .on("mouseenter", (event, d) => {
          setTooltip({
            x: event.clientX,
            y: event.clientY,
            content: `${d.country}: ${d.count} ALPHA ENTITIES`
          });
          d3.select(event.currentTarget).attr("fill", "#ffffff").attr("r", radiusScale(d.count) * 1.2);
        })
        .on("mouseleave", (event, d) => {
          setTooltip(null);
          d3.select(event.currentTarget).attr("fill", "#fbbf24").attr("r", radiusScale(d.count));
        });

      // Central indicator dots
      markerGroups.append("circle")
        .attr("r", 2)
        .attr("fill", "#000000");
    });
  }, [billionaires]);

  return (
    <div className="relative w-full aspect-video bg-editorial-ink rounded-[40px] p-4 overflow-hidden border border-gray-800 shadow-2xl group">
      {/* HUD Elements */}
      <div className="absolute inset-0 pointer-events-none border-[1px] border-white/5 rounded-[40px] m-4" />
      <div className="absolute top-8 left-8 flex items-center gap-2">
        <div className="w-1.5 h-1.5 rounded-full bg-editorial-accent animate-pulse" />
        <span className="text-[10px] font-black uppercase tracking-[0.4em] text-white/40">Geospatial Wealth Distro</span>
      </div>

      <svg ref={svgRef} className="w-full h-full" />
      
      {tooltip && (
        <div 
          className="fixed z-[100] bg-white text-editorial-ink px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest pointer-events-none shadow-2xl border border-gray-100"
          style={{ left: tooltip.x + 15, top: tooltip.y + 15 }}
        >
          {tooltip.content}
        </div>
      )}
      
      <div className="absolute bottom-8 right-8 flex flex-col gap-2 items-end">
        <div className="text-[9px] font-black uppercase tracking-[0.2em] text-white/30 border-b border-white/10 pb-2 mb-2">Live Vector Feed</div>
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-editorial-accent" />
            <span className="text-[9px] font-black uppercase tracking-widest text-white/50">High Concentration</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-gray-700" />
            <span className="text-[9px] font-black uppercase tracking-widest text-white/50">Network Nodes</span>
          </div>
        </div>
      </div>

      {/* Atmospheric grain/noise */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[url('https://grainy-gradients.vercel.app/noise.svg')]" />
    </div>
  );
};
