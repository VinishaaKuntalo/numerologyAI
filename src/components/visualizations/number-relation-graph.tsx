"use client";

import { useEffect, useRef } from "react";
import * as d3 from "d3";
import type { NumerologyChart } from "@/lib/numerology";

type GNode = d3.SimulationNodeDatum & { id: string; name: string; val: number };

export function NumberRelationGraph({ chart }: { chart: NumerologyChart }) {
  const ref = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const nodes: GNode[] = [
      { id: "lp", name: "Life Path", val: chart.lifePath.value },
      { id: "de", name: "Destiny", val: chart.destiny.value },
      { id: "su", name: "Soul", val: chart.soulUrge.value },
      { id: "pe", name: "Persona", val: chart.personality.value },
      { id: "py", name: "P.Year", val: chart.personalYear.value },
    ];

    const links: d3.SimulationLinkDatum<GNode>[] = [
      { source: "lp", target: "de" },
      { source: "de", target: "su" },
      { source: "su", target: "pe" },
      { source: "lp", target: "py" },
    ];

    const width = el.clientWidth || 320;
    const height = 220;

    const svg = d3.select(el);
    svg.selectAll("*").remove();

    const sim = d3
      .forceSimulation(nodes)
      .force(
        "link",
        d3.forceLink<GNode, d3.SimulationLinkDatum<GNode>>(links).id((d) => d.id).distance(72)
      )
      .force("charge", d3.forceManyBody().strength(-190))
      .force("center", d3.forceCenter(width / 2, height / 2));

    const link = svg
      .append("g")
      .attr("stroke", "rgba(196,166,255,0.35)")
      .selectAll("line")
      .data(links)
      .join("line")
      .attr("stroke-width", 1.2);

    const node = svg.append("g").selectAll("g").data(nodes).join("g");

    node
      .append("circle")
      .attr("r", 26)
      .attr("fill", "rgba(18,14,32,0.92)")
      .attr("stroke", "rgba(255,255,255,0.12)");

    node
      .append("text")
      .attr("text-anchor", "middle")
      .attr("dy", 4)
      .attr("fill", "#f4f0ff")
      .attr("font-size", 13)
      .text((d) => String(d.val));

    node
      .append("text")
      .attr("text-anchor", "middle")
      .attr("dy", 36)
      .attr("fill", "#9792b5")
      .attr("font-size", 9)
      .text((d) => d.name);

    sim.on("tick", () => {
      link
        .attr("x1", (d) => (d.source as GNode).x ?? 0)
        .attr("y1", (d) => (d.source as GNode).y ?? 0)
        .attr("x2", (d) => (d.target as GNode).x ?? 0)
        .attr("y2", (d) => (d.target as GNode).y ?? 0);

      node.attr("transform", (d) => `translate(${d.x ?? 0},${d.y ?? 0})`);
    });

    return () => {
      sim.stop();
    };
  }, [chart]);

  return <svg ref={ref} width="100%" height={220} className="overflow-visible" />;
}
