(function() {
    const width = 1000;
    const height = 800;
  
    // 创建 SVG 画布
    const svg = d3.select('#cards-canvas-container')
      .append('svg')
        .attr('width', width)
        .attr('height', height);
  
    // 定义箭头标记
    const defs = svg.append('defs');
  
    defs.append('marker')
      .attr('id', 'arrow-end')
      .attr('viewBox', '0 -5 10 10')
      .attr('refX', 15)
      .attr('refY', 0)
      .attr('markerWidth', 6)
      .attr('markerHeight', 6)
      .attr('orient', 'auto')
      .append('path')
        .attr('d', 'M0,-5L10,0L0,5')
        .attr('fill', '#999');
  
    defs.append('marker')
      .attr('id', 'arrow-start')
      .attr('viewBox', '0 -5 10 10')
      .attr('refX', -5)
      .attr('refY', 0)
      .attr('markerWidth', 6)
      .attr('markerHeight', 6)
      .attr('orient', 'auto')
      .append('path')
        .attr('d', 'M0,-5L10,0L0,5')
        .attr('fill', '#999');
  
    // 加载节点数据（Excel）和链接数据（CSV）
    Promise.all([
      // 1) 加载 Excel 文件为 ArrayBuffer
      d3.arrayBuffer('cards/Reclassified_Node_Table.xlsx'),
      // 2) 加载 CSV 文件
      d3.csv('cards/Half_Earth_Socialism_Full_Edges.csv')
    ]).then(([arrayBuffer, rawLinks]) => {
      // 使用 SheetJS 解析 Excel
      const workbook = XLSX.read(arrayBuffer, { type: 'array' });
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      const nodes = XLSX.utils.sheet_to_json(worksheet);
      // 建立 name -> node 对照表
      const nodeByName = new Map(nodes.map(d => [d.name, d]));
  
      // 处理链接数据：将 Source/Target 名称替换为节点对象
      const links = rawLinks.map(d => ({
        source: nodeByName.get(d.Source),
        target: nodeByName.get(d.Target),
        relation: d['Relation Type'],
        direction: d.Direction.trim(),
        style: d['Line Style'].trim()
      }));
  
      // 力导向布局
      const simulation = d3.forceSimulation(nodes)
        .force('link', d3.forceLink(links).id(d => d.name).distance(150))
        .force('charge', d3.forceManyBody().strength(-300))
        .force('center', d3.forceCenter(width / 2, height / 2));
  
      // 绘制链接
      const linkGroup = svg.append('g').attr('class', 'links');
      const linkPaths = linkGroup.selectAll('path')
        .data(links)
        .enter()
        .append('path')
          .attr('id', (_, i) => 'linkPath' + i)
          .attr('fill', 'none')
          .attr('stroke', '#999')
          .attr('stroke-width', 1.5)
          .attr('stroke-dasharray', d => d.style === 'dashed' ? '4,4' : '0')
          .attr('marker-end', d => d.direction === '→' || d.direction === '↔' ? 'url(#arrow-end)' : '')
          .attr('marker-start', d => d.direction === '←' || d.direction === '↔' ? 'url(#arrow-start)' : '');
  
      // 在链接上添加文字说明
      const linkLabels = svg.append('g').attr('class', 'link-labels')
        .selectAll('text')
        .data(links)
        .enter()
        .append('text')
          .attr('font-size', '10px')
          .attr('fill', '#555')
        .append('textPath')
          .attr('xlink:href', (_, i) => '#linkPath' + i)
          .attr('startOffset', '50%')
          .text(d => d.relation);
  
      // 绘制节点（包含图片）
      const nodeGroup = svg.append('g').attr('class', 'nodes');
      const nodeElements = nodeGroup.selectAll('g')
        .data(nodes)
        .enter()
        .append('g')
          .call(d3.drag()
            .on('start', dragstarted)
            .on('drag', dragged)
            .on('end', dragended)
          );
  
      // 可选：在图片后绘制背景圆圈
      nodeElements.append('circle')
        .attr('r', 24)
        .attr('fill', '#eee');
  
      nodeElements.append('image')
        .attr('xlink:href', d => `cards/${d.id}.png`)
        .attr('width', 48)
        .attr('height', 48)
        .attr('x', -24)
        .attr('y', -24);
  
      // 更新布局时的位置
      simulation.on('tick', () => {
        linkPaths.attr('d', d => {
          return `M${d.source.x},${d.source.y} L${d.target.x},${d.target.y}`;
        });
  
        nodeElements.attr('transform', d => `translate(${d.x},${d.y})`);
      });
  
      // 拖拽事件处理函数
      function dragstarted(event, d) {
        if (!event.active) simulation.alphaTarget(0.3).restart();
        d.fx = d.x;
        d.fy = d.y;
      }
      function dragged(event, d) {
        d.fx = event.x;
        d.fy = event.y;
      }
      function dragended(event, d) {
        if (!event.active) simulation.alphaTarget(0);
        d.fx = null;
        d.fy = null;
      }
    });
  })();