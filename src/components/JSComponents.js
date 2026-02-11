import React, { useEffect, useState } from 'react';
import { MolViewer } from 'react-molviewer';
import pkg from '../../package.json';
import { styleExample1, styleExample2 } from '../jmscripts/templates';

const { name, version, dependencies } = pkg;
const { 'react-molviewer': reactMolviewerVersion } = dependencies;

// https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/cid/8002/record/SDF?record_type=3d
function JSPubChem() {
  return (
    <div className="full-container">
      <h2>
        {name} Ver. {version} (react-molviewer Ver. {reactMolviewerVersion})
      </h2>
      <MolViewer
        molContent="https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/cid/8002/record/SDF?record_type=3d"
        viewType="file"
        fnCb={() => {}}
        fnInit={() => {}}
      />
    </div>
  );
}

// https://www.chemotion-repository.net/api/v1/public/molecule.json?id=1139
function JSChemRepo() {
  const [molContent, setMolContent] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchMolContent = async () => {
    try {
      const response = await fetch('/api/chemotion/molecule.json?id=1139');

      if (response.ok) {
        const data = await response.json();
        const { molfile } = data.molecule;
        setMolContent(molfile);
      } else {
        const errorText = await response.text();
        console.error('Response error:', response.status, errorText);
        setError(`HTTP ${response.status}: ${errorText}`);
      }
    } catch (error) {
      console.error('Fetch error:', error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMolContent();
  }, []);

  if (loading) return <span>Loading...</span>;
  if (error) return <div style={{ color: 'red', padding: '20px' }}>Error: {error}</div>;
  if (molContent === '') return <span>No content loaded</span>;

  return (
    <div className="full-container">
      <h2>
        {name} Ver. {version} (react-molviewer Ver. {reactMolviewerVersion})
      </h2>
      <MolViewer
        molContent={molContent}
        viewType="mol"
        fnCb={() => {}}
        fnInit={() => {}}
        jmScripts={[styleExample1]}
      />
    </div>
  );
}

// http://localhost:8080/jsmol/data/1xdn.pdb
function JSPDB() {
  return (
    <div className="full-container">
      <h2>
        {name} Ver. {version} (react-molviewer Ver. {reactMolviewerVersion})
      </h2>
      <MolViewer
        molContent="http://localhost:8080/jsmol/data/1xdn.pdb"
        viewType="file"
        fnCb={() => {}}
        fnInit={() => {}}
        jmScripts={[styleExample2]}
      />
    </div>
  );
}

// http://localhost:8080/jsmol/data/caffeine.mol
function JSComponent() {
  return (
    <div className="full-container">
      <h2>
        {name} Ver. {version} (react-molviewer Ver. {reactMolviewerVersion})
      </h2>
      <MolViewer
        molContent="http://localhost:8080/jsmol/data/caffeine.mol"
        viewType="file"
        fnCb={() => {}}
        fnInit={() => {}}
      />
    </div>
  );
}

export { JSComponent, JSChemRepo, JSPubChem, JSPDB };
