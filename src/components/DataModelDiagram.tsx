"use client";

import { useMemo } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  Node,
  Edge,
  Position,
  useNodesState,
  useEdgesState,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import dagre from "dagre";

interface Entity {
  name: string;
  fields: { name: string; type: string }[];
}

interface Relationship {
  from: string;
  to: string;
  type: string;
}

const nodeWidth = 220;
const nodeHeight = 80;

function getLayoutedElements(nodes: Node[], edges: Edge[]) {
  const g = new dagre.graphlib.Graph();
  g.setDefaultEdgeLabel(() => ({}));
  g.setGraph({ rankdir: "LR", nodesep: 60, ranksep: 100 });

  nodes.forEach((node) => {
    g.setNode(node.id, { width: nodeWidth, height: nodeHeight });
  });

  edges.forEach((edge) => {
    g.setEdge(edge.source, edge.target);
  });

  dagre.layout(g);

  const layoutedNodes = nodes.map((node) => {
    const pos = g.node(node.id);
    return {
      ...node,
      position: {
        x: pos.x - nodeWidth / 2,
        y: pos.y - nodeHeight / 2,
      },
    };
  });

  return { nodes: layoutedNodes, edges };
}

function EntityNode({ data }: { data: { label: string; fields: { name: string; type: string }[] } }) {
  return (
    <div className="rounded-lg border bg-card text-card-foreground shadow-sm min-w-[200px]">
      <div className="border-b px-3 py-2 font-semibold text-sm bg-muted/50 rounded-t-lg">
        {data.label}
      </div>
      <div className="px-3 py-2 space-y-1">
        {data.fields.map((field, i) => (
          <div key={i} className="flex justify-between gap-4 text-xs">
            <span className="font-medium">{field.name}</span>
            <span className="text-muted-foreground">{field.type}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

const nodeTypes = { entityNode: EntityNode };

interface DataModelDiagramProps {
  entities: Entity[];
  relationships: Relationship[];
}

export function DataModelDiagram({ entities, relationships }: DataModelDiagramProps) {
  const initialNodes: Node[] = useMemo(
    () =>
      entities.map((entity, i) => ({
        id: entity.name,
        type: "entityNode",
        position: { x: 0, y: i * 150 },
        data: { label: entity.name, fields: entity.fields },
        sourcePosition: Position.Right,
        targetPosition: Position.Left,
      })),
    [entities]
  );

  const initialEdges: Edge[] = useMemo(
    () =>
      relationships.map((rel, i) => ({
        id: `e-${i}`,
        source: rel.from,
        target: rel.to,
        label: rel.type,
        animated: true,
        style: { stroke: "hsl(var(--muted-foreground))" },
        labelStyle: { fontSize: 10, fill: "hsl(var(--muted-foreground))" },
      })),
    [relationships]
  );

  const { nodes, edges } = useMemo(
    () => getLayoutedElements(initialNodes, initialEdges),
    [initialNodes, initialEdges]
  );

  const [flowNodes, , onNodesChange] = useNodesState(nodes);
  const [flowEdges, , onEdgesChange] = useEdgesState(edges);

  if (entities.length === 0) {
    return (
      <div className="flex items-center justify-center h-40 text-sm text-muted-foreground">
        No data model defined yet.
      </div>
    );
  }

  return (
    <div className="h-80 w-full rounded-lg border">
      <ReactFlow
        nodes={flowNodes}
        edges={flowEdges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        nodeTypes={nodeTypes}
        fitView
        attributionPosition="bottom-left"
        proOptions={{ hideAttribution: true }}
      >
        <Background />
        <Controls showInteractive={false} />
      </ReactFlow>
    </div>
  );
}
