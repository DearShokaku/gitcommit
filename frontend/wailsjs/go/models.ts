export namespace main {
	
	export class CommitTemplate {
	    id: string;
	    name: string;
	    type: string;
	    scope: string;
	    subject: string;
	    body: string;
	    footer: string;
	    is_breaking: boolean;
	    description: string;
	
	    static createFrom(source: any = {}) {
	        return new CommitTemplate(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.id = source["id"];
	        this.name = source["name"];
	        this.type = source["type"];
	        this.scope = source["scope"];
	        this.subject = source["subject"];
	        this.body = source["body"];
	        this.footer = source["footer"];
	        this.is_breaking = source["is_breaking"];
	        this.description = source["description"];
	    }
	}
	export class CommitType {
	    value: string;
	    label: string;
	    description: string;
	
	    static createFrom(source: any = {}) {
	        return new CommitType(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.value = source["value"];
	        this.label = source["label"];
	        this.description = source["description"];
	    }
	}

}

