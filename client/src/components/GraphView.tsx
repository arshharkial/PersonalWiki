
import React, { useMemo, useRef, useEffect, useState } from 'react';
import type { ForceGraphMethods } from 'react-force-graph-2d';
import ForceGraph2D from 'react-force-graph-2d';

interface GraphViewProps {
    files: { filename: string; content: string }[];
    onNodeClick: (nodeId: string) => void;
}

export const GraphView: React.FC<GraphViewProps> = ({ files, onNodeClick }) => {
    const fgRef = useRef<ForceGraphMethods | undefined>(undefined);
    const [dimensions, setDimensions] = useState({ width: 800, height: 600 });
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (containerRef.current) {
            setDimensions({
                width: containerRef.current.clientWidth,
                height: containerRef.current.clientHeight
            });
        }

        const handleResize = () => {
            if (containerRef.current) {
                setDimensions({
                    width: containerRef.current.clientWidth,
                    height: containerRef.current.clientHeight
                });
            }
        };

        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    const data = useMemo(() => {
        const nodes = files.map(f => ({ id: f.filename.replace('.md', ''), group: 1 }));
        const links: { source: string; target: string }[] = [];

        files.forEach(f => {
            const source = f.filename.replace('.md', '');
            const regex = /\[\[(.*?)\]\]/g;
            let match;
            while ((match = regex.exec(f.content)) !== null) {
                const target = match[1];
                // Only link if target exists (or maybe link to non-existent too?)
                // For visualization, let's link if we know about it or create a ghost node?
                // Simple version: Link to anything.
                // Check if target node exists in our list, if not add it?
                if (!nodes.find(n => n.id === target)) {
                    nodes.push({ id: target, group: 2 }); // Group 2 for potential/ghost nodes
                }
                links.push({ source, target });
            }
        });

        return { nodes, links };
    }, [files]);

    return (
        <div ref={containerRef} className="w-full h-full bg-slate-50 overflow-hidden">
            <ForceGraph2D
                ref={fgRef}
                width={dimensions.width}
                height={dimensions.height}
                graphData={data}
                nodeLabel="id"
                nodeAutoColorBy="group"
                linkDirectionalArrowLength={3.5}
                linkDirectionalArrowRelPos={1}
                onNodeClick={(node) => onNodeClick(node.id as string)}
                cooldownTicks={100}
            />
        </div>
    );
};
