    // The generic program remains available while variants compile or on errors.
    // Without KHR, first-use linking is synchronous and cached, never per frame.
    class RemasterMeshPrograms {
      constructor(gl,names,limit=24){
        this.gl=gl;this.names=names;this.limit=limit;
        this.parallel=gl.getExtension('KHR_parallel_shader_compile');
        this.entries=new Map();this.failures=0;this.evictions=0;
      }
      get pendingCount(){
        let count=0;for(const entry of this.entries.values())if(entry.pending)count++;
        return count;
      }
      request(state){
        const key=remasterMeshVariantKey(state),entries=this.entries;
        let pipeline=entries.get(key);
        if(pipeline){entries.delete(key);entries.set(key,pipeline);}
        else {
          const started=performance.now();
          try{pipeline=makeRemasterPipeline(this.gl,remasterMeshVertex,remasterMeshVariantFragment(state),this.names,this.parallel);}
          catch(error){pipeline={failed:true,pending:false};this.failures++;console.warn('Chronos manteve o shader de compatibilidade:',error.message);}
          pipeline.creationMs=performance.now()-started;
          entries.set(key,pipeline);
          while(entries.size>this.limit){const oldest=entries.keys().next().value,expired=entries.get(oldest);if(!expired.failed)this.gl.deleteProgram(expired.program);entries.delete(oldest);this.evictions++;}
        }
        return pipeline.pending||pipeline.failed?null:pipeline;
      }
      poll(){
        if(!this.parallel)return;
        const gl=this.gl;
        for(const entry of this.entries.values()){
          if(!entry.pending||!gl.getProgramParameter(entry.program,this.parallel.COMPLETION_STATUS_KHR))continue;
          try{finishRemasterPipeline(gl,entry,this.names);}
          catch(error){entry.pending=false;entry.failed=true;this.failures++;gl.deleteProgram(entry.program);console.warn('Chronos manteve o shader de compatibilidade:',error.message);}
        }
      }
      dispose(){
        for(const entry of this.entries.values())if(!entry.failed)this.gl.deleteProgram(entry.program);
        this.entries.clear();
      }
    }
