    function remasterIndexedVertices(vertices){
      const count=vertices.length/7,bits=new Uint32Array(vertices.buffer,vertices.byteOffset,vertices.length);
      const buckets=new Map(),offsets=new Int32Array(count),links=new Int32Array(count),indices=new Uint32Array(count);
      let unique=0;
      for(let index=0,offset=0;index<count;index++,offset+=7){
        let hash=2166136261;
        for(let j=0;j<7;j++)hash=Math.imul(hash^bits[offset+j],16777619);
        let candidate=buckets.get(hash),found=-1;
        while(candidate!==undefined&&candidate>=0){
          const at=offsets[candidate];let same=true;
          for(let j=0;j<7;j++)if(bits[at+j]!==bits[offset+j]){same=false;break;}
          if(same){found=candidate;break;}candidate=links[candidate];
        }
        if(found<0){found=unique++;offsets[found]=offset;links[found]=buckets.get(hash)??-1;buckets.set(hash,found);}
        indices[index]=found;
      }
      const compact=unique<=65535?new Uint16Array(indices):indices;
      if(unique*28+compact.byteLength>=vertices.byteLength*.94)return {vertices,indices:null,unique:count};
      const packed=new Float32Array(unique*7);
      for(let i=0;i<unique;i++)packed.set(vertices.subarray(offsets[i],offsets[i]+7),i*7);
      return {vertices:packed,indices:compact,unique};
    }
